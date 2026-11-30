import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Printer, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { usePageMeta } from "@/hooks/usePageMeta";
import { formatCOP, readLastOrder, SHIPPING_NOTE, shippingLabelFor, shortOrderCode } from "@/lib/order";
import { isCodCity } from "@/data/businessInfo";
import { SELLER_LABEL, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "@/data/businessInfo";

/** Comprobante del pedido enviado: imprimible o guardable como PDF desde el navegador */
const OrderConfirmation = () => {
  usePageMeta({ title: "Pedido recibido | FerreEcoTools", path: "/confirmacion" });
  const order = readLastOrder();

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
  const waText = encodeURIComponent(`Hola FerreEcoTools, envié el pedido ${code} y quiero confirmar el transporte.`);

  return (
    <div className="min-h-screen py-8 md:py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        <Card className="print:shadow-none print:border-0">
          <CardContent className="pt-10 pb-8">
            <div className="text-center mb-8">
              <div className="inline-flex p-3 rounded-full bg-primary/10 mb-4 print:hidden">
                <CheckCircle2 className="h-12 w-12 text-primary" />
              </div>
              <h1 className="font-display text-3xl font-extrabold mb-2">¡Recibimos tu pedido!</h1>
              <p className="text-muted-foreground">
                Pedido <strong className="text-foreground">{code}</strong> · {date}
              </p>
            </div>

            <div className="rounded-2xl border border-border/70 bg-muted/40 p-5 mb-6 text-sm leading-relaxed">
              <p className="font-semibold mb-1">Próximo paso</p>
              <p className="text-muted-foreground">
                Te escribiremos por WhatsApp al {order.customer.phone} para confirmar el pedido y, si es envío nacional, el
                valor de la transportadora y el medio de pago. El pedido se despacha solo cuando lo confirmes. {SHIPPING_NOTE}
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
                <dt>Transporte</dt>
                <dd>{shippingLabelFor(isCodCity(order.customer.city.split(",")[0]))}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Pago</dt>
                <dd>Contra entrega</dd>
              </div>
            </dl>

            <h2 className="font-semibold mb-2">Entrega</h2>
            <p className="text-sm text-muted-foreground mb-6">
              {order.customer.fullName} · {order.customer.address}, {order.customer.city}
              {order.customer.notes ? ` · ${order.customer.notes}` : ""}
            </p>

            <p className="text-xs text-muted-foreground mb-8">
              Vendedor: {SELLER_LABEL}. Aceptaste los Términos y Condiciones (versión {order.termsVersion}) y autorizaste
              el tratamiento de datos según la Política (versión {order.privacyVersion}). Ofertas por WhatsApp:{" "}
              {order.marketingOptIn ? "autorizadas" : "no autorizadas"}. Contacto: WhatsApp {WHATSAPP_DISPLAY}.
            </p>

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
