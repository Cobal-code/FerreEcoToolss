// Datos del comercio que exige el Estatuto del Consumidor (Ley 1480 de 2011, art. 50) y la
// Ley 1581 de 2012 (responsable del tratamiento). Fuente única para pie de página, contacto,
// políticas y checkout: cambia aquí y se actualiza en todo el sitio.

import { BUSINESS_ADDRESS } from "@/data/businessLocation";

/** Razón social o nombre del titular del comercio */
export const LEGAL_NAME: string | null = "Ferrelectricos Castellanos";
/** NIT con dígito de verificación */
export const NIT: string | null = "1233697237-6";
export const TRADE_NAME = "FerreEcoTools";
export const CITY = "Villavicencio, Meta, Colombia";
export const ADDRESS = `${BUSINESS_ADDRESS}, Meta, Colombia`;
export const EMAIL = "ferreecotools@gmail.com";
export const PHONES = ["+57 313 790 6406", "+57 310 734 8281"];
/** WhatsApp principal (solo dígitos, con indicativo) */
export const WHATSAPP_NUMBER = "573137906406";
export const WHATSAPP_DISPLAY = "+57 313 790 6406";
export const SIC_URL = "https://www.sic.gov.co";

/** Horario de atención confirmado por el titular */
export const BUSINESS_HOURS = [
  { days: "Lunes a sábado", hours: "9:00 a. m. - 8:00 p. m." },
  { days: "Domingos y festivos", hours: "9:00 a. m. - 3:00 p. m." },
];
export const BUSINESS_HOURS_NOTE = "A veces respondemos también fuera de este horario.";

/** Ciudad donde se entrega con pago contra entrega */
export const COD_CITY = "Villavicencio";
export const isCodCity = (city: string) =>
  city.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase() === "villavicencio";

/** Redes sociales con cuenta real (no añadir enlaces sin una cuenta válida) */
export const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/profile.php?id=61571334246979",
  tiktok: "https://www.tiktok.com/@ferreecotools",
};

/** Medios de pago: al recibir en Villavicencio; por transferencia (sin efectivo) en envíos nacionales */
export const PAYMENT_METHODS = ["Efectivo", "Nequi", "Daviplata", "Bancolombia", "Bre-B"];

/** Versiones vigentes de los documentos legales; se guardan con cada autorización y pedido */
export const TERMS_VERSION = "2026-11-30.2";
export const PRIVACY_VERSION = "2026-11-30";
export const LEGAL_UPDATED_LABEL = "30 de noviembre de 2026";

export const SELLER_LABEL = LEGAL_NAME ? `${LEGAL_NAME}${NIT ? ` (NIT ${NIT})` : ""}` : TRADE_NAME;
