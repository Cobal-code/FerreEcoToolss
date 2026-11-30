import { Link } from "react-router-dom";
import { usePageMeta } from "@/hooks/usePageMeta";
import { LegalSection, legalLinkClass } from "@/components/LegalSection";
import {
  ADDRESS,
  CITY,
  EMAIL,
  LEGAL_NAME,
  LEGAL_UPDATED_LABEL,
  NIT,
  PAYMENT_METHODS,
  PHONES,
  SIC_URL,
  TERMS_VERSION,
  TRADE_NAME,
  WHATSAPP_DISPLAY,
} from "@/data/businessInfo";

const Terms = () => {
  usePageMeta({
    title: "Términos y Condiciones | FerreEcoTools",
    description:
      "Términos y condiciones de compra en FerreEcoTools: identificación del vendedor, precios, transporte, pago contra entrega, retracto, garantía y reversión del pago.",
    path: "/terminos",
  });

  return (
    <div className="min-h-screen py-10 md:py-14">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-8 md:mb-10 text-center">
            Términos y Condiciones
          </h1>

          <LegalSection id="vendedor" title="1. Identificación del vendedor">
            <ul>
              <li>
                <strong>Nombre comercial:</strong> {TRADE_NAME}
              </li>
              {LEGAL_NAME && (
                <li>
                  <strong>Titular:</strong> {LEGAL_NAME}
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
                <strong>Dirección de la tienda:</strong> {ADDRESS}
              </li>
              <li>
                <strong>Contacto:</strong> WhatsApp {WHATSAPP_DISPLAY} · Teléfonos {PHONES.join(" · ")} · {EMAIL}
              </li>
            </ul>
          </LegalSection>

          <LegalSection title="2. Alcance">
            <p>
              Estos términos regulan las compras que haces en ferreecotools.com y los pedidos que confirmas por WhatsApp
              a partir de la tienda. Se aplican junto con la{" "}
              <Link to="/devoluciones" className={legalLinkClass}>
                Política de Retracto, Devoluciones y Garantía
              </Link>{" "}
              y la{" "}
              <Link to="/privacidad" className={legalLinkClass}>
                Política de Tratamiento de Datos
              </Link>
              . Nada de lo aquí previsto limita los derechos que te reconoce la Ley 1480 de 2011 (Estatuto del Consumidor).
            </p>
          </LegalSection>

          <LegalSection title="3. Productos, información e imágenes">
            <ul>
              <li>
                La descripción de cada producto (marca, referencia, características y garantía) es la información que
                ofrecemos y por la que respondemos. Si el producto entregado no corresponde a ella, puedes pedir el cambio,
                la devolución o la garantía.
              </li>
              <li>
                Las fotografías buscan mostrar el producto real. Pueden existir diferencias menores de color o iluminación,
                pero no de marca, referencia, contenido del kit ni características anunciadas.
              </li>
              <li>
                La disponibilidad se confirma al procesar el pedido. Si un producto no está disponible, te lo informamos
                antes del despacho y no se cobra.
              </li>
            </ul>
          </LegalSection>

          <LegalSection title="4. Precios y transporte">
            <ul>
              <li>Los precios están en pesos colombianos (COP) e incluyen los impuestos aplicables.</li>
              <li>
                El precio que respetamos es el informado al momento en que haces el pedido. Los cambios de precio solo
                aplican a pedidos posteriores.
              </li>
              <li>
                <strong>Cobertura:</strong> enviamos a todo el territorio nacional donde lleguen las transportadoras que
                operan en Colombia.
              </li>
              <li>
                <strong>Villavicencio:</strong> envío gratis, entrega en un plazo de 24 horas y pago contra entrega.
              </li>
              <li>
                <strong>Resto del país:</strong> el valor del envío se calcula con nuestra tabla de tarifas según el
                municipio o zona de destino y el peso y tamaño del paquete (considerando las cantidades y el embalaje).
                Cuando hay tarifa para tu pedido, el envío y el total aparecen antes de confirmar y ese es el valor que se
                cobra: queda fijo para tu pedido aunque la tabla cambie después.
              </li>
              <li>
                <strong>Cotización manual:</strong> para destinos especiales, productos voluminosos o pedidos fuera de los
                rangos de la tabla, te informamos por WhatsApp o llamada el valor del envío y el total antes de despachar. El
                pedido solo se despacha si aceptas ese valor; si no lo aceptas, se cancela sin costo.
              </li>
              <li>
                Despachamos en un plazo de 24 horas desde que se confirma el pedido (y el pago, en envíos nacionales); el
                tiempo de entrega depende de la transportadora. Si se retrasa, te mantendremos informado; seguimos siendo
                responsables ante ti por la entrega.
              </li>
            </ul>
          </LegalSection>

          <LegalSection title="5. Pedidos y pagos">
            <ul>
              <li>
                Antes de enviar el pedido verás el detalle de productos, cantidades, subtotal, transporte y total, y podrás
                corregirlo.
              </li>
              <li>
                <strong>En Villavicencio</strong> el pago se realiza contra entrega, al recibir el pedido, en{" "}
                {PAYMENT_METHODS.slice(0, -1).join(", ")} o {PAYMENT_METHODS[PAYMENT_METHODS.length - 1]}.
              </li>
              <li>
                <strong>Fuera de Villavicencio</strong> no hay pago contra entrega: una vez acordado el valor del envío, el
                pago se hace por transferencia (Nequi, Daviplata, Bancolombia o Bre-B) antes del despacho.
              </li>
              <li>Debes suministrar datos veraces y completos para la entrega.</li>
            </ul>
          </LegalSection>

          <LegalSection title="6. Rechazo o cancelación de pedidos">
            <p>Solo podemos rechazar o cancelar un pedido por estas causas objetivas:</p>
            <ul>
              <li>El producto se agotó o no está disponible en la cantidad pedida.</li>
              <li>La dirección está fuera de la cobertura de las transportadoras disponibles.</li>
              <li>No logramos comunicarnos contigo para confirmar el pedido después de varios intentos razonables.</li>
              <li>No aceptas el valor del transporte informado antes del despacho.</li>
              <li>Los datos del pedido son claramente falsos o hay indicios razonables de fraude o suplantación.</li>
            </ul>
            <p>
              En todos los casos te informamos el motivo por WhatsApp, llamada o correo. Si hubieras realizado algún pago,
              te lo devolvemos completo en un plazo máximo de 15 días calendario.
            </p>
          </LegalSection>

          <LegalSection id="retracto" title="7. Derecho de retracto">
            <p>
              Tienes <strong>5 días hábiles</strong> desde la entrega para retractarte de la compra. Debes devolver el
              producto en las mismas condiciones en que lo recibiste y los costos de transporte de la devolución corren por
              tu cuenta. Te devolvemos todas las sumas pagadas, sin descuentos ni retenciones, en un plazo máximo de{" "}
              <strong>15 días calendario</strong> desde que ejerces el retracto y cumples con la devolución del producto y
              la entrega de los datos para el reembolso. Detalle y excepciones en la{" "}
              <Link to="/devoluciones#retracto" className={legalLinkClass}>
                Política de Retracto, Devoluciones y Garantía
              </Link>
              .
            </p>
          </LegalSection>

          <LegalSection id="garantia" title="8. Garantía legal">
            <p>
              Todos los productos nuevos tienen garantía legal por el término que otorgan el fabricante o nuestro
              proveedor (algunos productos tienen hasta 5 años) o, si no se indica, por 1 año desde la entrega. Respondemos como vendedor: primero reparación gratuita y, si no es posible o la
              falla se repite, cambio o devolución del dinero según la ley. Los costos de transporte de la garantía son
              nuestros.{" "}
              <Link to="/devoluciones#garantia" className={legalLinkClass}>
                Ver condiciones de garantía
              </Link>
              .
            </p>
          </LegalSection>

          <LegalSection id="reversion" title="9. Reversión del pago">
            <p>
              Si pagas con un instrumento de pago electrónico, puedes pedir la reversión del pago en caso de fraude,
              operación no solicitada, producto no entregado, o producto defectuoso o distinto al pedido, presentando la
              queja dentro de los <strong>5 días hábiles</strong> siguientes.{" "}
              <Link to="/devoluciones#reversion" className={legalLinkClass}>
                Ver procedimiento
              </Link>
              .
            </p>
          </LegalSection>

          <LegalSection title="10. Responsabilidad">
            <p>
              Respondemos por la calidad, idoneidad y seguridad de los productos y por la información que publicamos, en
              los términos de la ley. No respondemos por daños causados por el uso indebido del producto o por no seguir
              sus instrucciones de uso y seguridad, cuando ello se demuestre.
            </p>
          </LegalSection>

          <LegalSection title="11. Uso del sitio">
            <p>
              No está permitido usar el sitio con fines ilícitos, enviar pedidos o reseñas falsas, ni intentar acceder a
              áreas o datos restringidos.
            </p>
          </LegalSection>

          <LegalSection title="12. Cambios a estos términos">
            <p>
              Podemos actualizar estos términos; la versión vigente se publica en esta página con su fecha. Los cambios no
              afectan los pedidos ya realizados, que se rigen por la versión aceptada al comprar.
            </p>
          </LegalSection>

          <LegalSection title="13. Quejas, ley aplicable y autoridad">
            <p>
              Estos términos se rigen por la ley colombiana. Puedes presentarnos peticiones, quejas o reclamos por los
              canales indicados arriba. Además, en cualquier momento puedes acudir a la{" "}
              <a href={SIC_URL} target="_blank" rel="noopener noreferrer" className={legalLinkClass}>
                Superintendencia de Industria y Comercio (www.sic.gov.co)
              </a>{" "}
              o a los jueces competentes, incluidos los de tu domicilio, según la ley.
            </p>
          </LegalSection>

          <p className="text-sm text-muted-foreground text-center mt-10">
            Versión {TERMS_VERSION} · Última actualización: {LEGAL_UPDATED_LABEL}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Terms;
