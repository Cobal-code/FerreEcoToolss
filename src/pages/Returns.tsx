import { Link } from "react-router-dom";
import { usePageMeta } from "@/hooks/usePageMeta";
import { LegalSection, legalLinkClass } from "@/components/LegalSection";
import {
  ADDRESS,
  BUSINESS_HOURS,
  EMAIL,
  LEGAL_UPDATED_LABEL,
  PHONES,
  SELLER_LABEL,
  SIC_URL,
  TERMS_VERSION,
  WHATSAPP_DISPLAY,
} from "@/data/businessInfo";

const Returns = () => {
  usePageMeta({
    title: "Retracto, devoluciones y garantía | FerreEcoTools",
    description:
      "Derecho de retracto de 5 días hábiles, reembolso en máximo 15 días calendario, garantía legal y reversión del pago según el Estatuto del Consumidor.",
    path: "/devoluciones",
  });

  return (
    <div className="min-h-screen py-10 md:py-14">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-4 text-center">
            Retracto, Devoluciones y Garantía
          </h1>
          <p className="text-center text-muted-foreground mb-8 md:mb-10 max-w-2xl mx-auto">
            Aquí explicamos por separado tus derechos legales (retracto, garantía y reversión del pago, según la Ley 1480
            de 2011 y sus modificaciones, incluida la Ley 2439 de 2024) y nuestra política comercial de devoluciones
            voluntarias. Vendedor: {SELLER_LABEL}.
          </p>

          <nav aria-label="Contenido" className="mb-8 rounded-xl border border-border bg-muted/40 p-4 text-sm">
            <p className="font-semibold mb-2">Resumen</p>
            <ul className="grid gap-1 sm:grid-cols-2">
              <li>
                <a className={legalLinkClass} href="#retracto">Retracto: 5 días hábiles, reembolso máx. 15 días calendario</a>
              </li>
              <li>
                <a className={legalLinkClass} href="#garantia">Garantía: la del fabricante o proveedor (mínimo 1 año)</a>
              </li>
              <li>
                <a className={legalLinkClass} href="#reversion">Reversión del pago: queja en 5 días hábiles</a>
              </li>
              <li>
                <a className={legalLinkClass} href="#voluntaria">Devolución voluntaria: 30 días (política comercial)</a>
              </li>
            </ul>
          </nav>

          <LegalSection id="retracto" title="1. Derecho de retracto (derecho legal)" highlight>
            <p>
              Como compraste a distancia (tienda en línea, WhatsApp o teléfono), puedes retractarte de la compra sin
              explicar el motivo (artículo 47 de la Ley 1480 de 2011).
            </p>
            <ul>
              <li>
                <strong>Plazo para retractarte:</strong> 5 días hábiles contados desde el día en que recibes el producto.
              </li>
              <li>
                <strong>Cómo ejercerlo:</strong> avísanos dentro de ese plazo por WhatsApp ({WHATSAPP_DISPLAY}) o al correo{" "}
                {EMAIL}, indicando tu nombre, el número o fecha del pedido y que deseas retractarte. Te confirmaremos la
                recepción.
              </li>
              <li>
                <strong>Tu obligación:</strong> devolver el producto por los mismos medios y en las mismas condiciones en
                que lo recibiste (sin uso distinto de la simple revisión, con sus accesorios, manuales y empaque), y darnos
                los datos necesarios para hacerte el reembolso (por ejemplo, la cuenta o billetera a la que debemos
                transferir).
              </li>
              <li>
                <strong>Costos de transporte de la devolución:</strong> corren por tu cuenta, como lo establece la ley.
                También puedes entregarlo directamente en la tienda ({ADDRESS}).
              </li>
              <li>
                <strong>Reembolso:</strong> te devolvemos <strong>todas las sumas pagadas</strong>, incluido el valor del
                envío original si lo pagaste, sin descuentos ni retenciones, en un plazo máximo de{" "}
                <strong>15 días calendario</strong> contados desde que ejerciste el retracto y cumpliste las obligaciones
                anteriores (devolución del producto y entrega de los datos para el reembolso).
              </li>
            </ul>
            <p>
              <strong>Excepciones legales:</strong> el retracto no aplica, entre otros casos previstos en la ley, a bienes
              confeccionados conforme a las especificaciones del consumidor o claramente personalizados, ni a bienes de
              uso personal (por ejemplo, mascarillas, tapones u orejeras de protección auditiva) que por razones de higiene
              no pueden devolverse una vez abiertos.
            </p>
          </LegalSection>

          <LegalSection id="garantia" title="2. Garantía legal (derecho legal)" highlight>
            <p>
              Todos los productos nuevos que vendemos tienen garantía legal de calidad, idoneidad y seguridad (artículos 7
              al 18 de la Ley 1480 de 2011). Ante ti responde {SELLER_LABEL} como vendedor, junto con el productor o
              importador. Puedes presentar la reclamación directamente en nuestra tienda o por nuestros canales.
            </p>
            <ul>
              <li>
                <strong>Término:</strong> trasladamos la garantía que nos otorgan el fabricante o nuestro proveedor, según
                lo indicado en el producto, su empaque o la ficha del producto; varía por producto y algunos tienen hasta{" "}
                <strong>5 años</strong>. Si no se indica ningún término, es de <strong>1 año</strong> contado desde la
                entrega. En ningún caso es menor a la garantía legal.
              </li>
              <li>
                <strong>Cómo reclamar:</strong> escríbenos por WhatsApp o correo con tu nombre, el producto, la fecha de
                compra y una descripción de la falla (fotos o video ayudan). No es obligatorio presentar factura: basta
                cualquier medio que pruebe la compra. Te daremos constancia de la recepción.
              </li>
              <li>
                <strong>Soluciones:</strong> primero se repara el producto sin costo para ti. Si la reparación no es posible,
                puedes elegir el cambio por otro producto igual o de similares características, o la devolución del dinero.
                Si después de repararlo la falla se repite, puedes pedir, a tu elección, una nueva reparación, el cambio o
                la devolución total o parcial del precio pagado.
              </li>
              <li>
                <strong>Transporte:</strong> los costos de transporte para hacer efectiva la garantía (envío del producto
                defectuoso y regreso del producto reparado o cambiado) corren por nuestra cuenta.
              </li>
              <li>
                <strong>Daños en el transporte o producto distinto:</strong> te recomendamos revisar el pedido al recibirlo y
                avisarnos lo antes posible (idealmente dentro de las 48 horas) con fotos del producto y del empaque. Esta
                recomendación agiliza el trámite, pero <strong>no limita ni reduce</strong> tu garantía legal.
              </li>
            </ul>
            <p>
              <strong>Cuándo no aplica:</strong> la garantía solo se puede negar en los casos que prevé la ley (fuerza
              mayor o caso fortuito, hecho de un tercero, uso indebido del producto o no haber seguido las instrucciones de
              instalación, uso o mantenimiento). Por ejemplo, golpes, humedad o conexión a un voltaje incorrecto solo
              excluyen la garantía si <strong>se demuestra</strong> que esa circunstancia causó la falla; la carga de
              probarlo es del vendedor o productor.
            </p>
          </LegalSection>

          <LegalSection id="reversion" title="3. Reversión del pago (derecho legal)" highlight>
            <p>
              Aplica cuando pagaste con tarjeta de crédito, débito o cualquier otro instrumento de pago electrónico
              (artículo 51 de la Ley 1480 de 2011 y Decreto 1074 de 2015), en estos casos:
            </p>
            <ul>
              <li>Fuiste víctima de fraude o la operación no fue solicitada por ti.</li>
              <li>El producto comprado no te fue entregado.</li>
              <li>El producto entregado no corresponde a lo solicitado o es defectuoso.</li>
            </ul>
            <ol>
              <li>
                Presenta tu queja ante nosotros dentro de los <strong>5 días hábiles</strong> siguientes a la fecha en que
                conociste la operación fraudulenta o no solicitada, o en que debiste recibir el producto o lo recibiste
                defectuoso o distinto.
              </li>
              <li>
                Dentro del mismo plazo, avisa a la entidad emisora del instrumento de pago (tu banco o billetera) y pide la
                reversión. La entidad la tramita en los plazos que fija la reglamentación.
              </li>
              <li>Si recibiste el producto, debes devolverlo en las mismas condiciones en que lo recibiste.</li>
            </ol>
            <p>
              En Villavicencio los pedidos se pagan contra entrega; si pagaste en efectivo, la reversión del pago no aplica
              porque no hubo un instrumento electrónico, y puedes ejercer el retracto o la garantía. En los envíos
              nacionales el pago se hace por transferencia antes del despacho; si pagaste con un instrumento electrónico
              puedes pedir la reversión en los casos y plazos descritos arriba.
            </p>
          </LegalSection>

          <LegalSection id="voluntaria" title="4. Devolución voluntaria (política comercial de FerreEcoTools)">
            <p>
              Además de tus derechos legales, aceptamos devoluciones por cambio de opinión dentro de los{" "}
              <strong>30 días calendario</strong> siguientes a la entrega. Esta política es adicional: no reemplaza ni
              limita el retracto, la garantía ni la reversión del pago, que se rigen por las secciones anteriores.
            </p>
            <ul>
              <li>El producto debe estar sin usar, sin instalar y con su empaque, accesorios y manuales.</li>
              <li>
                No aplica a productos de higiene o protección personal ya abiertos, productos personalizados, ni
                herramientas eléctricas que ya se hayan usado.
              </li>
              <li>
                En la devolución voluntaria, los costos de envío (el original y el de la devolución) corren por tu cuenta y
                no se reembolsan, salvo que el producto tenga un defecto o no corresponda a lo pedido (en ese caso aplica la
                garantía o la reversión, sin costo para ti).
              </li>
              <li>Si la aprobamos, reembolsamos el valor del producto en un plazo máximo de 15 días calendario.</li>
            </ul>
          </LegalSection>

          <LegalSection title="5. Cómo hacer cualquier solicitud">
            <ol>
              <li>
                Escríbenos por WhatsApp ({WHATSAPP_DISPLAY}) o a {EMAIL} indicando qué solicitas (retracto, garantía,
                reversión o devolución voluntaria), tu nombre, el pedido y, si aplica, fotos.
              </li>
              <li>Te confirmamos la recepción y te indicamos cómo entregar o enviar el producto.</li>
              <li>Revisamos el producto y te informamos la respuesta y la solución.</li>
              <li>Si corresponde reembolso, lo hacemos por el medio acordado dentro de los plazos indicados arriba.</li>
            </ol>
            <p>
              Si no estás de acuerdo con nuestra respuesta, puedes presentar una queja o demanda ante la{" "}
              <a href={SIC_URL} target="_blank" rel="noopener noreferrer" className={legalLinkClass}>
                Superintendencia de Industria y Comercio (www.sic.gov.co)
              </a>
              . Consulta también nuestros{" "}
              <Link to="/terminos" className={legalLinkClass}>
                Términos y Condiciones
              </Link>
              .
            </p>
          </LegalSection>

          <LegalSection title="6. Canales de atención">
            <ul>
              <li>WhatsApp y teléfono: {PHONES.join(" · ")}</li>
              <li>Correo: {EMAIL}</li>
              <li>Tienda: {ADDRESS}</li>
              {BUSINESS_HOURS.map((h) => (
                <li key={h.days}>
                  {h.days}: {h.hours}
                </li>
              ))}
            </ul>
          </LegalSection>

          <p className="text-sm text-muted-foreground text-center mt-10">
            Versión {TERMS_VERSION} · Última actualización: {LEGAL_UPDATED_LABEL}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Returns;
