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
  PHONES,
  PRIVACY_VERSION,
  TRADE_NAME,
  WHATSAPP_DISPLAY,
} from "@/data/businessInfo";

const Privacy = () => {
  usePageMeta({
    title: "Política de Tratamiento de Datos Personales | FerreEcoTools",
    description:
      "Política de tratamiento de datos personales de FerreEcoTools (Ley 1581 de 2012): qué datos usamos, para qué, con quién los compartimos y cómo ejercer tus derechos.",
    path: "/privacidad",
  });

  return (
    <div className="min-h-screen py-10 md:py-14">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-4 text-center">
            Política de Tratamiento de Datos Personales
          </h1>
          <p className="text-center text-muted-foreground mb-8 md:mb-10 max-w-2xl mx-auto">
            Conforme a la Ley 1581 de 2012, el Decreto 1074 de 2015 (que incorpora el Decreto 1377 de 2013) y demás
            normas aplicables en Colombia.
          </p>

          <LegalSection id="responsable" title="1. Responsable del tratamiento">
            <ul>
              <li>
                <strong>Responsable:</strong> {LEGAL_NAME ?? TRADE_NAME}
                {NIT ? `, NIT ${NIT}` : ""}, que opera la tienda {TRADE_NAME}.
              </li>
              <li>
                <strong>Domicilio y dirección:</strong> {ADDRESS} ({CITY}).
              </li>
              <li>
                <strong>Canales para consultas y reclamos:</strong> correo {EMAIL}, WhatsApp {WHATSAPP_DISPLAY}, teléfonos{" "}
                {PHONES.join(" · ")}, o por escrito en la tienda.
              </li>
              <li>
                <strong>Persona encargada de atender consultas y reclamos:</strong> el titular del comercio, a través de los
                canales anteriores.
              </li>
            </ul>
          </LegalSection>

          <LegalSection id="datos" title="2. Qué datos tratamos y para qué">
            <p>Solo recolectamos los datos que tú nos das en estos formularios y canales:</p>
            <ul>
              <li>
                <strong>Pedido con pago contra entrega:</strong> nombre, teléfono, dirección, departamento, ciudad, notas de
                entrega y productos pedidos. Finalidades: confirmar el pedido y el valor del transporte, coordinar la entrega
                y el pago, atender retracto, garantías y reclamos, y cumplir obligaciones legales, contables y tributarias.
                El teléfono y la dirección se guardan cifrados.
              </li>
              <li>
                <strong>Pedido por WhatsApp:</strong> el contenido del carrito que tú envías desde tu WhatsApp, tu número y
                los mensajes de la conversación, para las mismas finalidades del pedido.
              </li>
              <li>
                <strong>Formulario de contacto:</strong> nombre, correo, teléfono (opcional) y mensaje, para responder tu
                solicitud.
              </li>
              <li>
                <strong>Reseñas:</strong> nombre que decides mostrar, calificación, comentario y fotos que subes, para
                publicarlas en la ficha del producto después de revisarlas.
              </li>
              <li>
                <strong>Promociones por WhatsApp (opcional):</strong> solo si lo autorizas aparte, después de confirmar tu
                pedido, con una casilla que aparece sin marcar. En ese caso usamos tu
                teléfono y los productos comprados para enviarte ofertas o un beneficio relacionado con tu compra. Puedes
                negarte sin que afecte tu compra.
              </li>
              <li>
                <strong>Datos técnicos:</strong> al visitar el sitio, los proveedores de alojamiento y del servidor reciben
                la dirección IP y datos del navegador para entregar las páginas, prevenir abusos (límites de envíos) y
                mantener la seguridad. No usamos herramientas de analítica ni publicidad.
              </li>
            </ul>
            <p>
              No solicitamos datos sensibles ni datos de menores de edad. El sitio no está dirigido a menores de 18 años.
            </p>
          </LegalSection>

          <LegalSection id="autorizacion" title="3. Autorización">
            <p>
              Al confirmar un pedido (o al abrir WhatsApp con el pedido) marcas una única casilla con la que aceptas los
              Términos y autorizas el tratamiento de tus datos solo para gestionar el pedido, contactarte sobre él y
              realizar la entrega. Esa casilla no incluye publicidad. La autorización para promociones es independiente,
              se ofrece después de confirmar, aparece sin marcar y es opcional. Guardamos evidencia de cada autorización
              (fecha, pedido asociado, finalidades y versiones del texto aceptado, de los Términos y de esta política). No
              registramos autorizaciones por visitar el sitio, llenar campos o abrir documentos.
            </p>
          </LegalSection>

          <LegalSection id="terceros" title="4. Con quién compartimos los datos">
            <p>No vendemos ni alquilamos datos personales. Intervienen estos terceros, solo en lo necesario:</p>
            <ul>
              <li>
                <strong>Supabase</strong> (base de datos y funciones del servidor): almacena pedidos, autorizaciones,
                reseñas y fotos de reseñas.
              </li>
              <li>
                <strong>Resend</strong> (envío de correos): transmite la notificación de pedidos y mensajes de contacto al
                correo de la tienda.
              </li>
              <li>
                <strong>Google</strong>: el correo de la tienda (Gmail) recibe esas notificaciones; además, el sitio carga
                tipografías de Google Fonts y, solo si decides abrirlo, el mapa de Google Maps.
              </li>
              <li>
                <strong>WhatsApp (Meta)</strong>: cuando eliges confirmar o hablar por WhatsApp, la conversación se rige
                también por las condiciones de WhatsApp.
              </li>
              <li>
                <strong>Cloudflare</strong>: alojamiento y entrega del sitio web.
              </li>
              <li>
                <strong>Google (reseñas)</strong>: la sección de reseñas de la página de inicio muestra opiniones
                publicadas en Google Maps; las fotos de perfil de sus autores se cargan desde servidores de Google, que
                reciben la dirección IP y los datos del navegador de quien visita la página.
              </li>
              <li>
                <strong>Transportadoras</strong>: reciben nombre, teléfono, dirección y ciudad para entregar el pedido.
              </li>
              <li>
                <strong>Autoridades</strong>: cuando lo exija la ley o una orden judicial.
              </li>
            </ul>
            <p>
              Algunos de estos proveedores pueden almacenar o procesar datos fuera de Colombia. Al autorizar el
              tratamiento aceptas esta transmisión o transferencia, que se hace con proveedores que ofrecen medidas de
              seguridad adecuadas.
            </p>
          </LegalSection>

          <LegalSection id="almacenamiento" title="5. Almacenamiento en tu navegador y cookies">
            <p>El sitio no usa cookies de analítica, publicidad ni seguimiento. Solo guarda en tu propio navegador:</p>
            <ul>
              <li>
                <strong>Carrito de compras</strong> (almacenamiento local), para que no pierdas los productos al navegar.
              </li>
              <li>
                <strong>Tema claro u oscuro</strong> que elegiste.
              </li>
              <li>
                <strong>Tu decisión sobre el mapa</strong>, si eliges cargar Google Maps. El mapa es un servicio de Google
                que puede usar sus propias cookies; por eso no se carga hasta que lo pides.
              </li>
            </ul>
            <p>Puedes borrar estos datos desde la configuración de tu navegador en cualquier momento.</p>
          </LegalSection>

          <LegalSection id="derechos" title="6. Tus derechos">
            <p>Como titular de los datos puedes:</p>
            <ul>
              <li>Conocer, actualizar y rectificar tus datos.</li>
              <li>Pedir prueba de la autorización que nos diste.</li>
              <li>Ser informado sobre el uso que hemos dado a tus datos.</li>
              <li>Revocar la autorización y pedir la supresión de tus datos cuando no exista un deber legal o contractual de conservarlos.</li>
              <li>Acceder gratuitamente a tus datos.</li>
              <li>
                Presentar quejas ante la Superintendencia de Industria y Comercio, después de haber agotado el trámite de
                consulta o reclamo ante nosotros.
              </li>
            </ul>
          </LegalSection>

          <LegalSection id="procedimiento" title="7. Cómo consultar, reclamar o revocar">
            <ol>
              <li>
                Envía tu solicitud a {EMAIL} o por WhatsApp ({WHATSAPP_DISPLAY}) con tu nombre, número de identificación o
                el teléfono usado en el pedido, la descripción de lo que pides (consulta, actualización, rectificación,
                supresión o revocatoria) y un medio de respuesta.
              </li>
              <li>
                <strong>Consultas:</strong> respondemos en máximo <strong>10 días hábiles</strong> desde que la recibimos.
                Si no es posible, te informamos los motivos y la fecha de respuesta, que no superará 5 días hábiles
                adicionales.
              </li>
              <li>
                <strong>Reclamos</strong> (corrección, actualización, supresión o incumplimiento): respondemos en máximo{" "}
                <strong>15 días hábiles</strong> desde el día siguiente a su recepción. Si no es posible, te informamos los
                motivos y la fecha de respuesta, que no superará 8 días hábiles adicionales. Si el reclamo está incompleto,
                te pedimos completarlo dentro de los 5 días siguientes; si pasan 2 meses sin que lo completes, se entiende
                desistido.
              </li>
              <li>
                <strong>Dejar de recibir promociones:</strong> responde “NO” al mensaje de WhatsApp o escríbenos por
                cualquiera de los canales. Lo aplicamos sin costo y sin afectar tus pedidos.
              </li>
            </ol>
          </LegalSection>

          <LegalSection id="conservacion" title="8. Conservación y seguridad">
            <ul>
              <li>
                Datos de pedidos: durante la relación comercial, el término de la garantía y los plazos que exigen las
                normas contables, tributarias y comerciales.
              </li>
              <li>Autorizaciones: mientras se conserven los datos que respaldan, para poder demostrarlas.</li>
              <li>Promociones: hasta que revoques la autorización.</li>
              <li>Mensajes de contacto: el tiempo necesario para atender tu solicitud y sus seguimientos.</li>
              <li>Reseñas: mientras estén publicadas o hasta que pidas retirarlas.</li>
            </ul>
            <p>
              Aplicamos medidas como cifrado del teléfono y la dirección, acceso restringido a la base de datos solo desde
              el servidor, conexiones cifradas (HTTPS) y límites contra envíos automatizados. Ninguna medida elimina por
              completo el riesgo, por lo que revisamos y mejoramos estos controles.
            </p>
          </LegalSection>

          <LegalSection id="vigencia" title="9. Vigencia y cambios">
            <p>
              Esta política rige desde su publicación. Si hacemos cambios sustanciales (por ejemplo, en las finalidades o
              en el responsable), los publicaremos en esta página con la nueva versión y fecha y, cuando corresponda, te
              pediremos una nueva autorización. Los datos se tratan mientras sea necesario para las finalidades descritas.
              Consulta también nuestros{" "}
              <Link to="/terminos" className={legalLinkClass}>
                Términos y Condiciones
              </Link>
              .
            </p>
          </LegalSection>

          <p className="text-sm text-muted-foreground text-center mt-10">
            Versión {PRIVACY_VERSION} · Última actualización: {LEGAL_UPDATED_LABEL}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
