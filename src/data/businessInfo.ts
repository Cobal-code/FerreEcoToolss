// Datos legales del comercio que exige el Estatuto del Consumidor (Ley 1480 de 2011, art. 50).
// Se muestran en el pie de página y en Términos y Condiciones.
// LEGAL_NAME y NIT se muestran solo cuando tienen valor.

import { BUSINESS_ADDRESS } from "@/data/businessLocation";

/** Razón social o nombre del titular del comercio */
export const LEGAL_NAME: string | null = "Ferrelectricos Castellanos";
/** NIT con dígito de verificación, p. ej. "900123456-7" */
export const NIT: string | null = "1233697237-6";
export const TRADE_NAME = "FerreEcoTools";
export const CITY = "Villavicencio, Meta, Colombia";
export const ADDRESS = `${BUSINESS_ADDRESS}, Meta, Colombia`;
export const EMAIL = "ferreecotools@gmail.com";
export const PHONES = ["+57 313 790 6406", "+57 310 734 8281"];
export const SIC_URL = "https://www.sic.gov.co";

/** Medios con los que se puede pagar al recibir el pedido (pago contra entrega) */
export const PAYMENT_METHODS = ["Efectivo", "Nequi", "Daviplata", "Bancolombia", "Bre-B"];
