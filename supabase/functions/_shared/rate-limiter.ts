/**
 * Límite de solicitudes para las funciones del servidor.
 * 1) Contador en memoria (rápido, pero se reinicia con cada instancia).
 * 2) Contador persistente en la base de datos (función hit_rate_limit), compartido entre
 *    instancias. La clave usa un hash SHA-256 de la IP: la IP no se guarda en claro.
 * Si la función de base de datos aún no existe, se usa solo el contador en memoria.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
};

const persistentHit = async (bucket: string, maxRequests: number): Promise<boolean | null> => {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return null;
  try {
    const client = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await client.rpc("hit_rate_limit", {
      p_bucket: bucket,
      p_max: maxRequests,
      p_window_seconds: RATE_LIMIT_WINDOW_MS / 1000,
    });
    if (error) return null;
    return data === true;
  } catch {
    return null;
  }
};

const RATE_LIMIT_WINDOW_MS = 60000; // 1 minute

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

// In-memory store (resets on each cold start, but provides some protection)
const rateLimitStore = new Map<string, RateLimitEntry>();

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetIn: number;
}

export async function checkRateLimit(
  req: Request,
  identifier: string,
  maxRequests: number = 10
): Promise<RateLimitResult> {
  try {
    // Get client IP from headers (Supabase edge functions provide this)
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
                     req.headers.get('x-real-ip') || 
                     'unknown';
    
    const rateLimitKey = `${identifier}:${clientIp}`;
    const now = Date.now();
    
    // Get current rate limit data
    const entry = rateLimitStore.get(rateLimitKey);
    
    let count = 1;
    let windowStart = now;
    
    if (entry) {
      // Check if we're still in the same window
      if (now - entry.windowStart < RATE_LIMIT_WINDOW_MS) {
        count = entry.count + 1;
        windowStart = entry.windowStart;
      }
      // If window has passed, start fresh (count = 1, windowStart = now)
    }
    
    // Update the rate limit entry
    rateLimitStore.set(rateLimitKey, { count, windowStart });
    
    // Clean up old entries periodically (to prevent memory leaks)
    if (rateLimitStore.size > 1000) {
      for (const [key, value] of rateLimitStore.entries()) {
        if (now - value.windowStart > RATE_LIMIT_WINDOW_MS) {
          rateLimitStore.delete(key);
        }
      }
    }
    
    let allowed = count <= maxRequests;
    if (allowed) {
      const persistent = await persistentHit(`${identifier}:${await sha256(clientIp)}`, maxRequests);
      if (persistent === false) allowed = false;
    }
    const remaining = Math.max(0, maxRequests - count);
    const resetIn = Math.max(0, RATE_LIMIT_WINDOW_MS - (now - windowStart));
    
    return { allowed, remaining, resetIn };
  } catch (error) {
    // If rate limiting fails, allow the request but log the error
    console.error('Rate limiter error:', error);
    return { allowed: true, remaining: 0, resetIn: 0 };
  }
}

export function createRateLimitResponse(corsHeaders: Record<string, string>): Response {
  return new Response(
    JSON.stringify({ 
      success: false, 
      error: "Demasiadas solicitudes. Por favor espera un momento e intenta de nuevo." 
    }),
    {
      status: 429,
      headers: { 
        "Content-Type": "application/json",
        "Retry-After": "60",
        ...corsHeaders 
      },
    }
  );
}
