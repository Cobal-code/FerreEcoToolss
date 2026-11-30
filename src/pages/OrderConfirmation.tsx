import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { MARKETING_CONSENT_TEXTS, MARKETING_CONSENT_VERSION } from "@/lib/consent";
import { PRIVACY_VERSION } from "@/data/businessInfo";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Printer, MessageCircle, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { usePageMeta } from "@/hooks/usePageMeta";
import { formatCOP, readLastOrder, shortOrderCode } from "@/lib/order";
import { shippingExplanation, shippingLabel } from "@/lib/shipping";
import { SELLER_LABEL, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "@/data/businessInfo";

/** Comprobante del pedido enviado: imprimible o guardable como PDF desde el navegador */
const OrderConfirmation = () => {
  usePageMeta({ title: "Pedido recibido | FerreEcoTools", path: "/confirmacion" });
  const [order] = useState(readLastOrder);
  const [wantsPromos, setWantsPromos] = useState(false);
  const [promoState, setPromoState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Publicidad: autorización opcional, aparte de la compra y solo si la persona la marca
  const savePromos = async () => {
    if (!order || !wantsPromos || promoState === "saving") return;
    setPromoState("saving");
    try {
      const res = await supabase.functions.invoke("order-consent", {
        body: {
          action: "marketing_opt_in",
          orderRef: order.orderRef,
          consent: { accepted: true, textVersion: MARKETING_CONSENT_VERSION, privacyVersion: PRIVACY_VERSION },
        },
      });
      if (res.error || res.data?.success === false) throw res.error ?? new Error(res.data?.error);
      setPromoState("saved");
    } catch (error) {
      console.error("Error al guardar la preferencia:", error);
      setPromoState("error");
    }
  };

  if (!order) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 text-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold mb-3">No hay un pedido reciente</h1>
          <p className="text-muted-foreground mb-6">El comprobante solo está disponible justo después de enviar el pedido.</p>
          <Button asChild>
            <Link to="/tienda">Ir a la tienda</Link>
          </Button>
        </div>
      </div>
    );
  }

  const code = shortOrderCode(order.orderRef);
  const date = new Date(order.createdAt).toLocaleString("es-CO", { timeZone: "America/Bogota" });
  const isQuote = order.requestType === "cotizacion";
  // Comprobantes guardados antes del cálculo automático no traen el envío
  const shipping = order.shipping ?? (isQuote ? { method: "cotizacion_manual" as const, cost: null, reason: "tarifas_pendientes" as const } : { method: "gratis_local" as const, cost: 0 as const });
  const isLocal = shipping.method === "gratis_local";
  const waText = encodeURIComponent(
    isQuote
      ? `Hola FerreEcoTools, envié la solicitud ${code} y quiero la cotización del envío.`
      : `Hola FerreEcoTools, envié el pedido ${code} y quiero coordinar la entrega.`,
  );

  return (
    <div className="min-h-screen py-8 md:py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        <Card className="print:shadow-none print:border-0">
          <CardContent className="pt-10 pb-8">
            <div className="text-center mb-8">
              <div className="inline-flex p-3 rounded-full bg-primary/10 mb-4 print:hidden">
                <CheckCircle2 className="h-12 w-12 text-primary" />
              </div>
              <h1 className="font-display text-3xl font-extrabold mb-2">
                {isQuote ? "¡Recibimos tu solicitud de cotización!" : "¡Recibimos tu pedido!"}
              </h1>
              <p className="text-muted-foreground">
                {isQuote ? "Solicitud" : "Pedido"} <strong className="text-foreground">{code}</strong> · {date}
              </p>
            </div>

            <div className="rounded-2xl border border-border/70 bg-muted/40 p-5 mb-6 text-sm leading-relaxed">
              <p className="font-semibold mb-1">Próximo paso</p>
              <p className="text-muted-foreground">
                {isQuote
                  ? `Te escribiremos por WhatsApp al ${order.customer.phone} con el valor aproximado del envío y el total. Todavía no es una compra definitiva: solo despachamos cuando aceptes ese valor y se acuerde el pago por transferencia.`
                  : isLocal
                    ? `Te escribiremos por WhatsApp al ${order.customer.phone} para coordinar la entrega.`
                    : `Te escribiremos por WhatsApp al ${order.customer.phone} con los datos para la transferencia; despachamos cuando se confirme el pago.`}{" "}
                {shippingExplanation(shipping)}
              </p>
            </div>

            <h2 className="font-semibold mb-3">Detalle</h2>
            <ul className="divide-y divide-border text-sm mb-4">
              {order.summary.lines.map((line) => (
                <li key={line.id} className="flex justify-between gap-4 py-2">
                  <span>
                    {line.name} × {line.quantity}
                  </span>
                  <span className="tabular-nums shrink-0">{formatCOP(line.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 text-sm mb-6">
              {order.summary.savings > 0 && (
                <div className="flex justify-between text-green-700 dark:text-green-400">
                  <dt>Ahorro en ofertas (incluido)</dt>
                  <dd className="tabular-nums">−{formatCOP(order.summary.savings)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Productos</dt>
                <dd className="font-semibold tabular-nums">{formatCOP(order.summary.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Envío</dt>
                <dd className="tabular-nums">{shippingLabel(shipping)}</dd>
              </div>
              {order.total != null && (
                <div className="flex justify-between border-t border-border pt-1.5">
                  <dt className="font-semibold">Total</dt>
                  <dd className="font-semibold tabular-nums">{formatCOP(order.total)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Pago</dt>
                <dd>{isLocal ? "Contra entrega" : isQuote ? "Transferencia, tras acordar el envío" : "Transferencia antes del despacho"}</dd>
              </div>
            </dl>

            <h2 className="font-semibold mb-2">Entrega</h2>
            <p className="text-sm text-muted-foreground mb-6">
              {order.customer.fullName} · {order.customer.address}, {order.customer.city}
              {order.customer.notes ? ` · ${order.customer.notes}` : ""}
            </p>

            <p className="text-xs text-muted-foreground mb-8">
              Vendedor: {SELLER_LABEL}. Aceptaste los Términos y Condiciones (versión {order.termsVersion}) y autorizaste
              el tratamiento de tus datos para gestionar este pedido, contactarte sobre él y entregarlo (autorización
              versión {order.consentTextVersion}; Política versión {order.privacyVersion}). Contacto: WhatsApp{" "}
              {WHATSAPP_DISPLAY}.
            </p>

            {/* Publicidad opcional: aparte del pedido, desmarcada y sin efecto si no se marca */}
            <section aria-labelledby="promos-title" className="mb-8 rounded-2xl border border-border p-4 text-sm print:hidden">
              <h2 id="promos-title" className="font-semibold mb-2">
                Ofertas por WhatsApp <span className="font-normal text-muted-foreground">(opcional)</span>
              </h2>
              {promoState === "saved" ? (
                <p className="text-muted-foreground" role="status">
                  Listo: te enviaremos ofertas relacionadas con tus compras. Puedes retirarte cuando quieras respondiendo “NO”.
                </p>
              ) : (
                <>
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="promos"
                      checked={wantsPromos}
                      onCheckedChange={(v) => setWantsPromos(v === true)}
                      className="mt-0.5 h-5 w-5"
                    />
                    <label htmlFor="promos" className="leading-snug cursor-pointer">
                      {MARKETING_CONSENT_TEXTS[MARKETING_CONSENT_VERSION]}
                    </label>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Tu pedido no depende de esto. Si no la marcas, no te enviaremos publicidad.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="mt-3"
                    disabled={!wantsPromos || promoState === "saving"}
                    onClick={savePromos}
                  >
                    {promoState === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
                    Guardar preferencia
                  </Button>
                  {promoState === "error" && (
                    <p className="mt-2 text-xs text-destructive" role="alert">
                      No pudimos guardar la preferencia. Inténtalo de nuevo; no te enviaremos publicidad sin ella.
                    </p>
                  )}
                </>
              )}
            </section>

            <div className="flex flex-col sm:flex-row gap-3 justify-center print:hidden">
              <Button size="lg" onClick={() => window.print()}>
                <Printer className="h-5 w-5" />
                Imprimir o guardar PDF
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-5 w-5" />
                  Escribir por WhatsApp
                </a>
              </Button>
            </div>
            <p className="text-center mt-6 print:hidden">
              <Link to="/tienda" className="text-sm underline underline-offset-2 text-muted-foreground hover:text-foreground">
                Seguir comprando
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OrderConfirmation;
