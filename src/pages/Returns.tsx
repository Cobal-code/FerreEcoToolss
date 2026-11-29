import { usePageMeta } from "@/hooks/usePageMeta";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BUSINESS_ADDRESS } from "@/data/businessLocation";

const Returns = () => {
  usePageMeta({
    title: "Devoluciones, retracto y garantía | FerreEcoTools",
    description: "Política de devoluciones de FerreEcoTools: derecho de retracto de 5 días hábiles, reversión del pago y garantía legal según el Estatuto del Consumidor.",
    path: "/devoluciones",
  });
  return (
    <div className="min-h-screen py-10 md:py-14">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-4 text-center">Política de Devoluciones</h1>
          <p className="text-center text-muted-foreground mb-8 md:mb-10">
            Derecho de retracto, reversión del pago y garantía según el Estatuto del Consumidor (Ley 1480 de 2011).
          </p>

          <Card className="mb-6 border-primary/40">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">1. Derecho de Retracto (5 días hábiles)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                Por ser una compra a distancia (tienda en línea, WhatsApp o teléfono), tienes derecho a
                retractarte de la compra, sin tener que dar explicaciones, conforme al <strong>artículo 47 de la
                Ley 1480 de 2011</strong>.
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Plazo:</strong> 5 días hábiles contados desde el día en que recibes el producto.
                </li>
                <li>
                  <strong>Cómo ejercerlo:</strong> avísanos dentro de ese plazo por WhatsApp (+57 313 790 6406) o
                  al correo ferreecotools@gmail.com indicando tu nombre, número de pedido y que deseas retractarte.
                </li>
                <li>
                  <strong>Devolución del producto:</strong> debes devolverlo en las mismas condiciones en que lo
                  recibiste, con sus accesorios y empaque. Los costos de transporte y demás gastos de la
                  devolución corren por tu cuenta, como lo establece la ley.
                </li>
                <li>
                  <strong>Reembolso:</strong> te devolvemos el dinero pagado, sin descuentos ni retenciones, en un
                  plazo máximo de 30 días calendario desde el momento en que ejerces el retracto.
                </li>
              </ul>
              <p>
                Según la ley, el retracto no aplica, entre otros casos, a bienes confeccionados según
                especificaciones del consumidor o claramente personalizados, ni a bienes de uso personal que por
                razones de higiene no pueden devolverse una vez abiertos (por ejemplo, mascarillas o protectores
                auditivos).
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6 border-primary/40">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">2. Reversión del Pago</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                Si pagaste con tarjeta de crédito, débito o cualquier otro instrumento de pago electrónico,
                puedes solicitar la reversión del pago conforme al <strong>artículo 51 de la Ley 1480 de 2011</strong> y
                el Decreto 1074 de 2015, en estos casos:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Fuiste víctima de fraude.</li>
                <li>La operación no fue solicitada por ti.</li>
                <li>El producto comprado no te fue entregado.</li>
                <li>El producto entregado no corresponde a lo solicitado o es defectuoso.</li>
              </ul>
              <p>
                <strong>Plazo:</strong> debes presentar la queja ante FerreEcoTools dentro de los 5 días hábiles
                siguientes a la fecha en que tuviste noticia de la operación fraudulenta o no solicitada, o en que
                debiste recibir el producto o lo recibiste defectuoso o distinto. Dentro del mismo plazo debes
                avisar a la entidad emisora del instrumento de pago (tu banco o billetera digital).
              </p>
              <p>
                Si la reversión procede, debes devolver el producto cuando lo hayas recibido. Para compras con pago
                contra entrega en efectivo, la devolución del dinero se hace directamente con nosotros siguiendo
                esta misma política.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">3. Devoluciones Voluntarias (30 días)</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Además del retracto, aceptamos devoluciones dentro de los <strong>30 días</strong> posteriores a la
                recepción del producto. Para ser elegible, el artículo debe cumplir las siguientes condiciones:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>El producto debe estar sin usar y en las mismas condiciones en que lo recibió</li>
                <li>Debe estar en el empaque original</li>
                <li>Debe incluir todos los accesorios y documentación</li>
                <li>Debe proporcionar el recibo o comprobante de compra</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">4. Productos No Retornables</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Los siguientes productos no son elegibles para devoluciones voluntarias:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Productos personalizados o hechos a medida</li>
                <li>Artículos de higiene y seguridad personal (mascarillas, guantes, etc.) una vez abiertos</li>
                <li>Productos que hayan sido utilizados o instalados</li>
                <li>Herramientas eléctricas que hayan sido conectadas a la corriente</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                Estas exclusiones no limitan la garantía legal: si un producto presenta un defecto de calidad,
                siempre puedes reclamarla (ver punto 8).
              </p>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">5. Proceso de Devolución</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Para iniciar una devolución, retracto o reclamo de garantía, siga estos pasos:
              </p>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Badge variant="secondary" className="h-6 min-w-6 flex items-center justify-center">1</Badge>
                  <div>
                    <p className="font-medium">Contáctenos</p>
                    <p className="text-sm text-muted-foreground">
                      Comuníquese con nuestro equipo por WhatsApp (+57 313 790 6406) o email
                      (ferreecotools@gmail.com) indicando su número de pedido y el motivo de la devolución.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Badge variant="secondary" className="h-6 min-w-6 flex items-center justify-center">2</Badge>
                  <div>
                    <p className="font-medium">Autorización</p>
                    <p className="text-sm text-muted-foreground">
                      Le confirmaremos la recepción de su solicitud y le daremos las instrucciones para entregar
                      o enviar el producto.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Badge variant="secondary" className="h-6 min-w-6 flex items-center justify-center">3</Badge>
                  <div>
                    <p className="font-medium">Empaque</p>
                    <p className="text-sm text-muted-foreground">
                      Empaque el producto de forma segura con todos sus componentes.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Badge variant="secondary" className="h-6 min-w-6 flex items-center justify-center">4</Badge>
                  <div>
                    <p className="font-medium">Entrega o envío</p>
                    <p className="text-sm text-muted-foreground">
                      Puede entregarlo en nuestra tienda ({BUSINESS_ADDRESS}) o enviarlo a esa dirección. Los costos
                      de envío de devolución corren por cuenta del cliente, excepto en caso de productos defectuosos.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">6. Productos Defectuosos o Dañados</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Si recibe un producto defectuoso o dañado:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Contáctenos lo antes posible, idealmente dentro de las 48 horas siguientes a la recepción</li>
                <li>Proporcione fotografías del producto y el empaque dañado</li>
                <li>Cubriremos los costos de envío para la devolución</li>
                <li>Ofreceremos la reparación, el cambio o el reembolso según lo establecido en la garantía legal</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">7. Reembolsos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Una vez que recibamos y verifiquemos su devolución:
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Le notificaremos la aprobación o rechazo de su reembolso por WhatsApp o email</li>
                <li>
                  Si se aprueba, el reembolso se hará en un plazo máximo de 30 días calendario (en el caso del
                  retracto, contados desde que lo ejerció)
                </li>
                <li>El dinero se devuelve por el mismo medio de pago o por transferencia a la cuenta que nos indique</li>
                <li>Los costos de envío originales no son reembolsables (excepto en casos de productos defectuosos)</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">8. Garantía Legal</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Todos los productos nuevos que vendemos tienen garantía legal de calidad, idoneidad y seguridad
                (artículos 7 al 11 de la Ley 1480 de 2011):
              </p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>El término es el indicado por el fabricante; si no se indica, es de 1 año desde la entrega</li>
                <li>Si el producto falla, se repara sin costo; si el defecto se repite, puede pedir el cambio o la devolución del dinero</li>
                <li>Conserve su comprobante de compra para hacer valer la garantía</li>
                <li>La garantía no cubre daños por mal uso, golpes, humedad o conexión a voltaje incorrecto</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg md:text-xl">9. Contacto y Autoridad de Protección al Consumidor</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-2">
                Para cualquier consulta sobre devoluciones, retracto, reversión del pago o garantías:
              </p>
              <ul className="text-muted-foreground space-y-1">
                <li>WhatsApp: +57 313 790 6406 o +57 310 734 8281</li>
                <li>Email: ferreecotools@gmail.com</li>
                <li>Tienda: {BUSINESS_ADDRESS}</li>
                <li>Horario de atención: Lunes a Viernes 9:00 - 18:00</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                Si no quedas satisfecho con nuestra respuesta, puedes acudir a la{" "}
                <a
                  href="https://www.sic.gov.co"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary underline underline-offset-2"
                >
                  Superintendencia de Industria y Comercio (www.sic.gov.co)
                </a>
                .
              </p>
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

export default Returns;
