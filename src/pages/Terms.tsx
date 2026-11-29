import { usePageMeta } from "@/hooks/usePageMeta";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ADDRESS, CITY, EMAIL, LEGAL_NAME, NIT, PAYMENT_METHODS, PHONES, SIC_URL, TRADE_NAME } from "@/data/businessInfo";

const linkClass = "font-medium text-primary underline underline-offset-2";

const Terms = () => {
  usePageMeta({
    title: "Términos y Condiciones | FerreEcoTools",
    description: "Términos y condiciones de compra en FerreEcoTools: precios, pagos, envíos, garantía, derecho de retracto y reversión del pago según la Ley 1480 de 2011.",
    path: "/terminos",
  });
  return (
    <div className="min-h-screen py-10 md:py-14">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-8 md:mb-10 text-center">Términos y Condiciones</h1>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">Identificación del Comercio</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-muted-foreground space-y-1">
                <li>
                  <strong>Nombre comercial:</strong> {TRADE_NAME}
                </li>
                {LEGAL_NAME && (
                  <li>
                    <strong>Razón social / titular:</strong> {LEGAL_NAME}
                  </li>
                )}
                {NIT && (
                  <li>
                    <strong>NIT:</strong> {NIT}
                  </li>
                )}
                <li>
                  <strong>Domicilio:</strong> {CITY}
                </li>
                <li>
                  <strong>Dirección:</strong> {ADDRESS}
                </li>
                <li>
                  <strong>Contacto:</strong> {EMAIL} · {PHONES.join(" · ")}
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">1. Aceptación de los Términos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Al acceder y utilizar FerreEcoTools, usted acepta cumplir con estos términos y condiciones.
                Si no está de acuerdo con alguno de estos términos, no debe utilizar nuestros servicios.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">2. Uso del Sitio Web</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                El contenido de este sitio web es para uso personal y no comercial. Usted no puede:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Modificar, copiar o distribuir el contenido sin autorización</li>
                <li>Usar el sitio para fines ilegales o no autorizados</li>
                <li>Intentar acceder a áreas restringidas del sistema</li>
                <li>Interferir con el funcionamiento del sitio</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">3. Productos y Precios</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Nos esforzamos por mostrar información precisa sobre nuestros productos:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Los precios están en pesos colombianos (COP) e incluyen IVA cuando aplica</li>
                <li>Se respeta el precio informado al momento de confirmar el pedido</li>
                <li>Los precios pueden cambiar para pedidos futuros</li>
                <li>Las imágenes son referenciales y pueden variar del producto real</li>
                <li>Nos reservamos el derecho de limitar cantidades</li>
                <li>La disponibilidad de stock está sujeta a cambios</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">4. Pedidos y Pagos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Al realizar un pedido:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Acepta proporcionar información veraz y completa</li>
                <li>Nos reservamos el derecho de rechazar o cancelar pedidos</li>
                <li>
                  El pago se realiza contra entrega, al recibir el pedido, en{" "}
                  {PAYMENT_METHODS.slice(0, -1).join(", ")} o {PAYMENT_METHODS[PAYMENT_METHODS.length - 1]}
                </li>
                <li>Recibirá confirmación del pedido por correo electrónico o WhatsApp</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">5. Envíos y Entregas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Los tiempos de entrega son estimados y pueden variar según la ubicación y disponibilidad.
                FerreEcoTools no se hace responsable por retrasos causados por terceros o circunstancias
                fuera de nuestro control.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6 border-primary/40">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">6. Derecho de Retracto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-muted-foreground">
              <p>
                En las compras a distancia tienes derecho a retractarte dentro de los <strong>5 días hábiles</strong>{" "}
                siguientes a la entrega del producto (artículo 47 de la Ley 1480 de 2011). Debes devolver el producto
                en las mismas condiciones en que lo recibiste y los costos de la devolución corren por tu cuenta. Te
                reembolsamos el valor pagado, sin descuentos ni retenciones, en un plazo máximo de 30 días calendario.
              </p>
              <p>
                El detalle, las excepciones y cómo ejercerlo están en nuestra{" "}
                <Link to="/devoluciones" className={linkClass}>
                  Política de Devoluciones
                </Link>
                .
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6 border-primary/40">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">7. Reversión del Pago</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-muted-foreground">
              <p>
                Si pagaste con tarjeta de crédito, débito u otro instrumento de pago electrónico, puedes pedir la
                reversión del pago (artículo 51 de la Ley 1480 de 2011) cuando hayas sido víctima de fraude, la
                operación no haya sido solicitada, el producto no se haya entregado, o el producto entregado no
                corresponda a lo solicitado o sea defectuoso.
              </p>
              <p>
                Debes presentar la queja ante nosotros y avisar a tu banco o entidad emisora dentro de los{" "}
                <strong>5 días hábiles</strong> siguientes a la fecha en que conociste la operación o en que debiste
                recibir el producto o lo recibiste. Más información en la{" "}
                <Link to="/devoluciones" className={linkClass}>
                  Política de Devoluciones
                </Link>
                .
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">8. Garantía</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Todos los productos nuevos tienen garantía legal de calidad, idoneidad y seguridad (artículos 7 al 11
                de la Ley 1480 de 2011) por el término que indique el fabricante o, si no lo indica, por 1 año desde
                la entrega.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">9. Limitación de Responsabilidad</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Sin perjuicio de los derechos que la ley reconoce al consumidor, FerreEcoTools no será responsable
                por daños derivados del mal uso de los productos o del incumplimiento de sus instrucciones de uso
                y seguridad.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">10. Modificaciones</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Nos reservamos el derecho de modificar estos términos en cualquier momento.
                Los cambios entrarán en vigor después de su publicación en el sitio y no afectan los pedidos ya confirmados.
                Es su responsabilidad revisar periódicamente estos términos.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">11. Ley Aplicable</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Estos términos se regirán e interpretarán de acuerdo con las leyes de Colombia.
                Cualquier disputa relacionada con estos términos estará sujeta a los jueces de
                Villavicencio, Meta, Colombia, sin perjuicio de tu derecho a presentar quejas o demandas ante la{" "}
                <a href={SIC_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Superintendencia de Industria y Comercio (www.sic.gov.co)
                </a>
                .
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">12. Contacto</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-2">
                Si tiene preguntas sobre estos términos, contáctenos:
              </p>
              <ul className="text-muted-foreground space-y-1">
                <li>Email: {EMAIL}</li>
                {PHONES.map((phone) => (
                  <li key={phone}>Teléfono: {phone}</li>
                ))}
                <li>Dirección: {ADDRESS}</li>
              </ul>
            </CardContent>
          </Card>

          <p className="text-sm text-muted-foreground text-center mt-10">
            Última actualización: Noviembre 2026
          </p>
        </div>
      </div>
    </div>
  );
};

export default Terms;
