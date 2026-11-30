// Registro de autorizaciones que no pasan por el formulario de pedido:
// - whatsapp_draft: la persona marcó la casilla única y abrió WhatsApp con el borrador del pedido.
//   Se guarda la evidencia SIN datos personales (los datos viajan solo en el mensaje que la persona
//   decide enviar). Abrir el borrador no significa que el mensaje se envió ni que hubo una venta.
// - marketing_opt_in: autorización opcional de publicidad, dada aparte después de confirmar el pedido.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { checkRateLimit, createRateLimitResponse } from "../_shared/rate-limiter.ts";
import { getCorsHeaders, handleCorsPreflightRequest } from "../_shared/cors.ts";
import {
  MARKETING_CONSENT_PURPOSES,
  MARKETING_CONSENT_TEXTS,
  ORDER_CONSENT_PURPOSES,
  ORDER_CONSENT_TEXTS,
} from "../_shared/consent.ts";

const bodySchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("whatsapp_draft"),
    orderRef: z.string().uuid(),
    consent: z.object({
      accepted: z.literal(true),
      textVersion: z.string().trim().min(1).max(40),
      termsVersion: z.string().trim().min(1).max(40),
      privacyVersion: z.string().trim().min(1).max(40),
    }),
    website: z.string().max(0).optional(),
  }),
  z.object({
    action: z.literal("marketing_opt_in"),
    orderRef: z.string().uuid(),
    consent: z.object({
      accepted: z.literal(true),
      textVersion: z.string().trim().min(1).max(40),
      privacyVersion: z.string().trim().min(1).max(40),
    }),
  }),
]);

// La autorización de publicidad solo se puede dar poco después del pedido, desde el comprobante
const MARKETING_WINDOW_MS = 24 * 60 * 60 * 1000;

const handler = async (req: Request): Promise<Response> => {
  const corsHeaders = getCorsHeaders(req);
  const preflight = handleCorsPreflightRequest(req);
  if (preflight) return preflight;

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...corsHeaders } });

  if (req.method !== "POST") return json({ success: false, error: "Método no permitido" }, 405);

  const rateLimit = await checkRateLimit(req, "order_consent", 10);
  if (!rateLimit.allowed) return createRateLimitResponse(corsHeaders);

  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) return json({ success: false, error: "Datos inválidos" }, 400);
    const body = parsed.data;

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false },
    });

    if (body.action === "whatsapp_draft") {
      if (body.website) return json({ success: true }); // envío automatizado: se ignora
      const text = ORDER_CONSENT_TEXTS[body.consent.textVersion];
      if (!text) return json({ success: false, error: "Versión de autorización no reconocida" }, 400);
      const { error } = await supabase.from("order_consents").insert({
        order_ref: body.orderRef,
        channel: "whatsapp",
        event: "borrador_whatsapp_abierto",
        purposes: ORDER_CONSENT_PURPOSES,
        consent_text_version: body.consent.textVersion,
        consent_text: text,
        terms_version: body.consent.termsVersion,
        privacy_version: body.consent.privacyVersion,
      });
      if (error && error.code !== "23505") {
        console.error("Error saving WhatsApp consent:", error);
        return json({ success: false, error: "No se pudo registrar la autorización" }, 500);
      }
      return json({ success: true, duplicate: error?.code === "23505" });
    }

    // marketing_opt_in
    const text = MARKETING_CONSENT_TEXTS[body.consent.textVersion];
    if (!text) return json({ success: false, error: "Versión de autorización no reconocida" }, 400);

    const { data: order, error: findError } = await supabase
      .from("post_purchase_customers")
      .select("id, created_at, marketing_consent_at")
      .eq("order_ref", body.orderRef)
      .maybeSingle();
    if (findError) {
      console.error("Error finding order:", findError);
      return json({ success: false, error: "No se pudo registrar la preferencia" }, 500);
    }
    if (!order || Date.now() - new Date(order.created_at).getTime() > MARKETING_WINDOW_MS) {
      return json({ success: false, error: "Pedido no encontrado" }, 404);
    }
    if (order.marketing_consent_at) return json({ success: true, duplicate: true });

    const now = new Date().toISOString();
    const { error: evidenceError } = await supabase.from("order_consents").insert({
      order_ref: body.orderRef,
      channel: "formulario",
      event: "publicidad_autorizada",
      purposes: MARKETING_CONSENT_PURPOSES,
      consent_text_version: body.consent.textVersion,
      consent_text: text,
      privacy_version: body.consent.privacyVersion,
      accepted_at: now,
    });
    if (evidenceError && evidenceError.code !== "23505") {
      console.error("Error saving marketing consent:", evidenceError);
      return json({ success: false, error: "No se pudo registrar la preferencia" }, 500);
    }
    const { error: updateError } = await supabase
      .from("post_purchase_customers")
      .update({
        accepts_promotions: true,
        marketing_consent_at: now,
        marketing_consent_version: body.consent.textVersion,
        marketing_revoked_at: null,
      })
      .eq("id", order.id);
    if (updateError) {
      console.error("Error updating marketing consent:", updateError);
      if (!evidenceError) {
        await supabase.from("order_consents").delete().eq("order_ref", body.orderRef).eq("event", "publicidad_autorizada");
      }
      return json({ success: false, error: "No se pudo registrar la preferencia" }, 500);
    }
    return json({ success: true });
  } catch (error) {
    console.error("Error in order-consent:", error);
    return json({ success: false, error: "No se pudo procesar la solicitud" }, 500);
  }
};

serve(handler);
