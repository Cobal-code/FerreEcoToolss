// Reseñas de Google del local físico (Places API New) con caché de 24 horas.
//
// Secretos de la función (se cargan desde .env con `supabase secrets set --env-file .env`):
//   GOOGLE_PLACES_API_KEY  clave de la Places API (New); nunca llega al navegador
//   GOOGLE_PLACE_ID        id del lugar en Google Maps
//   GOOGLE_REVIEW_LINK     enlace directo para dejar una reseña
//
// Cada visita lee la copia guardada en public.google_reviews_cache. Solo si tiene más de
// 24 horas se vuelve a consultar Google. Si Google falla, se responde con la última copia;
// si no hay claves o nunca hubo una copia, responde { available: false } y la web oculta la sección.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import { getCorsHeaders, handleCorsPreflightRequest } from "../_shared/cors.ts";

const CACHE_MS = 24 * 60 * 60 * 1000;
const MAX_REVIEWS = 5;

interface PublicReview {
  author: string;
  authorUrl: string | null;
  photoUrl: string | null;
  rating: number;
  relativeTime: string;
  publishTime: string | null;
  text: string;
  reviewUrl: string | null;
}

interface PublicPayload {
  available: true;
  rating: number | null;
  totalReviews: number;
  placeUrl: string | null;
  reviewLink: string | null;
  reviews: PublicReview[];
  fetchedAt: string;
}

// deno-lint-ignore no-explicit-any
const toPayload = (place: any, reviewLink: string | null, fetchedAt: string): PublicPayload => {
  // deno-lint-ignore no-explicit-any
  const reviews: PublicReview[] = (place.reviews ?? []).map((r: any) => ({
    author: r.authorAttribution?.displayName ?? "Cliente de Google",
    authorUrl: r.authorAttribution?.uri ?? null,
    photoUrl: r.authorAttribution?.photoUri ?? null,
    rating: Number(r.rating) || 0,
    relativeTime: r.relativePublishTimeDescription ?? "",
    publishTime: r.publishTime ?? null,
    text: r.text?.text ?? r.originalText?.text ?? "",
    reviewUrl: r.googleMapsUri ?? null,
  }));
  // Las más recientes primero (Google entrega hasta 5 reseñas por lugar)
  reviews.sort((a, b) => (b.publishTime ?? "").localeCompare(a.publishTime ?? ""));
  return {
    available: true,
    rating: typeof place.rating === "number" ? place.rating : null,
    totalReviews: Number(place.userRatingCount) || 0,
    placeUrl: place.googleMapsUri ?? null,
    reviewLink,
    reviews: reviews.slice(0, MAX_REVIEWS),
    fetchedAt,
  };
};

const handler = async (req: Request): Promise<Response> => {
  const preflight = handleCorsPreflightRequest(req);
  if (preflight) return preflight;
  const cors = getCorsHeaders(req);
  const json = (body: unknown, cacheSeconds = 0) =>
    new Response(JSON.stringify(body), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        // El navegador y la CDN pueden reutilizar la respuesta un rato sin tocar la base de datos
        "Cache-Control": cacheSeconds ? `public, max-age=${cacheSeconds}` : "no-store",
        ...cors,
      },
    });

  const apiKey = Deno.env.get("GOOGLE_PLACES_API_KEY");
  const placeId = Deno.env.get("GOOGLE_PLACE_ID");
  const reviewLink = Deno.env.get("GOOGLE_REVIEW_LINK") || null;
  if (!apiKey || !placeId) return json({ available: false, reason: "not_configured" }, 600);

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  // 1. Copia guardada
  const { data: cached } = await supabase
    .from("google_reviews_cache")
    .select("place_id, payload, fetched_at")
    .eq("id", 1)
    .maybeSingle();
  const cacheValid = cached && cached.place_id === placeId;
  if (cacheValid && Date.now() - new Date(cached.fetched_at).getTime() < CACHE_MS) {
    return json({ ...cached.payload, reviewLink }, 3600);
  }

  // 2. Consulta a Google (como máximo una vez al día)
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=es&regionCode=CO`, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri",
      },
    });
    if (!res.ok) throw new Error(`Places API ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const place = await res.json();
    const fetchedAt = new Date().toISOString();
    const payload = toPayload(place, reviewLink, fetchedAt);
    const { error } = await supabase
      .from("google_reviews_cache")
      .upsert({ id: 1, place_id: placeId, payload, fetched_at: fetchedAt });
    if (error) console.error("No se pudo guardar la caché de reseñas:", error);
    return json(payload, 3600);
  } catch (error) {
    console.error("Error consultando Google Places:", error);
    // 3. Respaldo: la última copia disponible, aunque tenga más de 24 horas
    if (cacheValid) return json({ ...cached.payload, reviewLink }, 600);
    return json({ available: false, reason: "unavailable" }, 300);
  }
};

serve(handler);
