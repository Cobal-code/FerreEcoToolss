// Textos de autorización vigentes. Fuente única: el sitio los muestra desde aquí y el servidor
// guarda como evidencia el texto de esta versión (nunca el que envíe el navegador).
// Para cambiar un texto, agrega una versión nueva; no edites una versión ya publicada.

export const ORDER_CONSENT_VERSION = "2026-11-30";

export const ORDER_CONSENT_TEXTS: Record<string, string> = {
  "2026-11-30":
    "Acepto los Términos y Condiciones y autorizo a Ferrelectricos Castellanos (FerreEcoTools) a tratar mis datos personales para gestionar mi pedido, contactarme sobre él y realizar la entrega, conforme a la Política de Tratamiento de Datos.",
};

/** Finalidades que cubre la casilla obligatoria (no incluye publicidad) */
export const ORDER_CONSENT_PURPOSES = ["gestionar_pedido", "contacto_sobre_pedido", "entrega"];

export const MARKETING_CONSENT_VERSION = "2026-11-30";

export const MARKETING_CONSENT_TEXTS: Record<string, string> = {
  "2026-11-30":
    "Quiero recibir por WhatsApp ofertas y beneficios de FerreEcoTools relacionados con mis compras. Puedo retirarme cuando quiera respondiendo NO.",
};

export const MARKETING_CONSENT_PURPOSES = ["publicidad_whatsapp"];

/** Pago contra entrega y envío gratis solo en Villavicencio; el resto es solicitud de cotización */
export const isCodCityName = (city: string) =>
  city
    .split(",")[0]
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase() === "villavicencio";
