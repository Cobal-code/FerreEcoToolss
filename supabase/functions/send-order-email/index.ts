import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import { checkRateLimit, createRateLimitResponse } from "../_shared/rate-limiter.ts";
import { getCorsHeaders, handleCorsPreflightRequest } from "../_shared/cors.ts";
import { validateCartItems, calculateTotal } from "../_shared/products.ts";
import { isCodCityName } from "../_shared/consent.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

// Input validation schemas
const orderItemSchema = z.object({
  id: z.union([z.string(), z.number()]),
  name: z.string().trim().min(1).max(200),
  price: z.number().min(0),
  quantity: z.number().int().positive().max(100),
});

const customerInfoSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(20),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(100),
  notes: z.string().trim().max(500).optional(),
});

const orderEmailRequestSchema = z.object({
  orderRef: z.string().uuid(),
  customerInfo: customerInfoSchema,
  cart: z.array(orderItemSchema).min(1).max(50),
  total: z.number().min(0),
});

// HTML encode to prevent XSS in email content
const htmlEncode = (str: string): string => {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
};

const handler = async (req: Request): Promise<Response> => {
  const corsHeaders = getCorsHeaders(req);
  
  // Handle CORS preflight requests
  const preflightResponse = handleCorsPreflightRequest(req);
  if (preflightResponse) return preflightResponse;

  // Rate limiting check - 10 requests per minute for order emails
  const rateLimit = await checkRateLimit(req, 'order_email', 10);
  if (!rateLimit.allowed) {
    console.warn("Rate limit exceeded for order email");
    return createRateLimitResponse(corsHeaders);
  }

  try {
    // Parse and validate input
    const rawData = await req.json();
    const validationResult = orderEmailRequestSchema.safeParse(rawData);
    
    if (!validationResult.success) {
      console.error("Validation error:", validationResult.error.errors);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Datos del pedido inválidos. Por favor verifica la información." 
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const { orderRef, customerInfo, cart } = validationResult.data;
    const orderCode = orderRef.replace(/-/g, "").slice(0, 8).toUpperCase();

    // Un solo aviso por pedido y solo para pedidos registrados por save-cod-customer.
    // Se "reclama" el envío de forma atómica: si ya se envió, no se repite.
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false },
    });
    const { data: claimed, error: claimError } = await supabase
      .from("post_purchase_customers")
      .update({ order_email_sent_at: new Date().toISOString() })
      .eq("order_ref", orderRef)
      .is("order_email_sent_at", null)
      .select("id, privacy_policy_version, terms_version, marketing_consent_at, shipping_method, shipping_cost, shipping_details, order_total");

    const migrationMissing = claimError && (claimError.code === "42703" || claimError.code === "PGRST204");
    if (claimError && !migrationMissing) {
      console.error("Order claim error:", claimError);
      throw new Error("Order lookup failed");
    }
    let consentInfo: {
      privacy_policy_version: string | null;
      terms_version: string | null;
      marketing_consent_at: string | null;
      shipping_method: string | null;
      shipping_cost: number | null;
      shipping_details: { configVersion?: string; zoneName?: string; billableKg?: number; reason?: string } | null;
      order_total: number | null;
    } | null = null;
    if (!migrationMissing) {
      if (!claimed || claimed.length === 0) {
        const { data: existing } = await supabase
          .from("post_purchase_customers")
          .select("id, order_email_sent_at")
          .eq("order_ref", orderRef)
          .maybeSingle();
        if (existing?.order_email_sent_at) {
          // Ya se avisó a la tienda de este pedido: respuesta idempotente
          return new Response(JSON.stringify({ success: true, duplicate: true }), {
            status: 200,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }
        return new Response(JSON.stringify({ success: false, error: "Pedido no encontrado." }), {
          status: 404,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      consentInfo = claimed[0];
    } else {
      console.warn("Faltan columnas de pedidos: aplica la migración 20261129090000");
    }

    // Validate cart items with server-side prices (prevents price manipulation)
    const validatedCart = validateCartItems(cart.map(item => ({ 
      id: typeof item.id === 'string' ? parseInt(item.id, 10) : item.id,
      quantity: item.quantity 
    })));
    
    if (!validatedCart) {
      console.error("Invalid product IDs in cart");
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Algunos productos no son válidos. Por favor actualiza tu carrito." 
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Calculate total from validated server-side prices
    const serverTotal = calculateTotal(validatedCart);

    // Sanitize all user inputs
    // El envío sale del pedido guardado (calculado por el servidor), no del navegador
    const shippingMethod = consentInfo?.shipping_method ?? (isCodCityName(customerInfo.city) ? "gratis_local" : "cotizacion_manual");
    const isCod = shippingMethod === "gratis_local";
    const isRated = shippingMethod === "tarifa" && consentInfo?.shipping_cost != null;
    const shippingCost = isRated ? consentInfo!.shipping_cost! : 0;
    const grandTotal = serverTotal + shippingCost;
    const details = consentInfo?.shipping_details;
    const safeCustomerInfo = {
      fullName: htmlEncode(customerInfo.fullName),
      phone: htmlEncode(customerInfo.phone),
      address: htmlEncode(customerInfo.address),
      city: htmlEncode(customerInfo.city),
      notes: customerInfo.notes ? htmlEncode(customerInfo.notes) : undefined,
    };

    console.log("Processing order email", orderCode, "Total productos:", serverTotal);

    // Formatear precio en pesos colombianos
    const formatPrice = (price: number) => {
      return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
      }).format(price);
    };

    // Construir lista de productos using validated cart with server prices
    const productsList = validatedCart
      .map(
        (item) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">${htmlEncode(item.name)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">${formatPrice(item.price)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right; font-weight: bold;">${formatPrice(item.price * item.quantity)}</td>
      </tr>
    `
      )
      .join("");

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9f9f9; padding: 20px; }
            .section { margin-bottom: 20px; }
            .section-title { font-size: 18px; font-weight: bold; margin-bottom: 10px; color: #4CAF50; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; background-color: white; }
            th { background-color: #4CAF50; color: white; padding: 10px; text-align: left; }
            .total-row { background-color: #f0f0f0; font-weight: bold; font-size: 18px; }
            .info-item { padding: 8px 0; border-bottom: 1px solid #eee; }
            .info-label { font-weight: bold; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛒 Nuevo Pedido ${orderCode} - Pago Contra Entrega</h1>
            </div>
            
            <div class="content">
              <div class="section">
                <div class="section-title">📋 Información del Cliente</div>
                <div class="info-item">
                  <span class="info-label">Nombre:</span> ${safeCustomerInfo.fullName}
                </div>
                <div class="info-item">
                  <span class="info-label">Teléfono:</span> ${safeCustomerInfo.phone}
                </div>
                <div class="info-item">
                  <span class="info-label">Dirección:</span> ${safeCustomerInfo.address}
                </div>
                <div class="info-item">
                  <span class="info-label">Ciudad:</span> ${safeCustomerInfo.city}
                </div>
                ${
                  safeCustomerInfo.notes
                    ? `
                <div class="info-item">
                  <span class="info-label">Notas adicionales:</span> ${safeCustomerInfo.notes}
                </div>
                `
                    : ""
                }
              </div>

              <div class="section">
                <div class="section-title">🛍️ Detalles del Pedido</div>
                <table>
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th style="text-align: center;">Cantidad</th>
                      <th style="text-align: right;">Precio Unit.</th>
                      <th style="text-align: right;">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${productsList}
                    <tr class="total-row">
                      <td colspan="3" style="padding: 15px; text-align: right;">TOTAL PRODUCTOS:</td>
                      <td style="padding: 15px; text-align: right; color: #4CAF50;">${formatPrice(serverTotal)}</td>
                    </tr>
                    <tr>
                      <td colspan="3" style="padding: 10px; text-align: right;">Transporte:</td>
                      <td style="padding: 10px; text-align: right;">${isCod ? "GRATIS" : isRated ? formatPrice(shippingCost) : "POR COTIZAR"}</td>
                    </tr>
                    ${isCod || isRated ? `<tr class="total-row"><td colspan="3" style="padding: 15px; text-align: right;">TOTAL A COBRAR:</td><td style="padding: 15px; text-align: right;">${formatPrice(grandTotal)}</td></tr>` : ""}
                  </tbody>
                </table>
              </div>

              <div class="section" style="background-color: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107;">
                ${isCod
                  ? `<strong>💰 Pedido en Villavicencio:</strong> pago contra entrega, envío gratis, entrega en 24 horas.<br><small><strong>Acción:</strong> confirmar por WhatsApp y entregar. Total a cobrar: ${formatPrice(serverTotal)}.</small>`
                  : isRated
                  ? `<strong>🚚 Pedido nacional con tarifa:</strong> envío ${formatPrice(shippingCost)} (tabla ${htmlEncode(details?.configVersion ?? "")}, ${htmlEncode(details?.zoneName ?? "")}, ${details?.billableKg ?? ""} kg a cobrar). Sin pago contra entrega.<br><small><strong>Acción:</strong> enviar al cliente por WhatsApp los datos para la transferencia de ${formatPrice(grandTotal)} y despachar al confirmar el pago.</small>`
                  : `<strong>📦 Solicitud de cotización (envío nacional):</strong> no hay pago contra entrega.<br><small><strong>Acción:</strong> cotizar el envío con la transportadora, informar al cliente por WhatsApp el valor aproximado y el total (${formatPrice(serverTotal)} + envío), acordar el pago por transferencia y despachar solo con su aceptación.</small>`}
              </div>

              <div class="section" style="font-size: 12px; color: #555;">
                <strong>Autorizaciones:</strong>
                datos personales y términos aceptados (política ${htmlEncode(consentInfo?.privacy_policy_version ?? "sin registro")}, términos ${htmlEncode(consentInfo?.terms_version ?? "sin registro")}).
                Ofertas por WhatsApp: ${consentInfo?.marketing_consent_at ? "SÍ autorizadas" : "NO autorizadas — no enviar publicidad"}.
              </div>
            </div>

            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
              <p>Este es un correo automático generado por FerreEcoTools</p>
              <p>Fecha: ${new Date().toLocaleString("es-CO", { timeZone: "America/Bogota" })}</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Enviar correo a la tienda usando la API de Resend
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "FerreEcoTools Pedidos <onboarding@resend.dev>",
        to: ["ferreecotools@gmail.com"],
        subject: isCod
          ? `Pedido ${orderCode} Villavicencio (contra entrega) - ${safeCustomerInfo.fullName} - ${formatPrice(serverTotal)}`
          : isRated
          ? `Pedido ${orderCode} envío nacional - ${safeCustomerInfo.fullName} - ${formatPrice(grandTotal)} (envío incluido)`
          : `Cotización ${orderCode} envío nacional - ${safeCustomerInfo.fullName} - ${formatPrice(serverTotal)} + envío`,
        html: emailHtml,
      }),
    });

    if (!emailResponse.ok) {
      const errorData = await emailResponse.text();
      console.error("Resend API error:", errorData);
      // Libera el pedido para que el reintento del cliente vuelva a intentar el aviso
      if (!migrationMissing) {
        await supabase.from("post_purchase_customers").update({ order_email_sent_at: null }).eq("order_ref", orderRef);
      }
      throw new Error("Email service error");
    }

    const emailResult = await emailResponse.json();
    console.log("Email sent successfully:", emailResult);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: unknown) {
    console.error("Error in send-order-email function:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: "No se pudo enviar el correo. Por favor intenta de nuevo." 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

Deno.serve(handler);
