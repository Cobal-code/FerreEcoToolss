// Envío: mismo cálculo que el servidor (supabase/functions/_shared/shipping.ts) y textos para la web
import { formatCOP } from "@/lib/order";
import type { ManualReason, ShippingQuote } from "../../supabase/functions/_shared/shipping";

export {
  quoteShipping,
  parseDestination,
  requestTypeFor,
  SHIPPING_CONFIG,
} from "../../supabase/functions/_shared/shipping";
export type { Destination, ShippingQuote } from "../../supabase/functions/_shared/shipping";

/** Condición general de envío (carrito, términos, inicio) */
export const SHIPPING_POLICY_NOTE =
  "En Villavicencio el envío es gratis y pagas al recibir. Para el resto del país, el envío se calcula según el destino, el peso y el tamaño del paquete; si tu destino o tu pedido no tiene tarifa automática, te enviamos la cotización antes de despachar y solo despachamos si la aceptas.";

/** Valor corto para la línea "Envío" de los resúmenes */
export const shippingLabel = (q: ShippingQuote): string => {
  if (q.method === "gratis_local") return "Gratis";
  if (q.method === "tarifa") return formatCOP(q.cost);
  return q.reason === "sin_destino" ? "Elige el destino" : "Por cotizar";
};

const MANUAL_SUBJECT: Record<Exclude<ManualReason, "sin_destino">, string> = {
  tarifas_pendientes: "tu destino",
  destino_sin_tarifa: "tu destino",
  destino_especial: "este destino",
  producto_voluminoso: "productos voluminosos",
  datos_de_producto_pendientes: "este pedido",
  fuera_de_rango: "pedidos de este peso o tamaño",
};

/** Explicación del envío según el resultado del cálculo */
export const shippingExplanation = (q: ShippingQuote): string => {
  if (q.method === "gratis_local") {
    return "Villavicencio: envío gratis, pagas al recibir y te entregamos en un plazo de 24 horas.";
  }
  if (q.method === "tarifa") {
    return "Envío calculado según el destino, el peso y el tamaño del paquete. Pagas por transferencia antes del despacho (el pago contra entrega solo aplica en Villavicencio); despachamos en 24 horas y el tiempo de entrega depende de la transportadora.";
  }
  if (q.reason === "sin_destino") return "Elige el departamento y la ciudad para ver el envío.";
  return `Para ${MANUAL_SUBJECT[q.reason]} cotizamos el envío con la transportadora y te enviamos el valor antes de despachar; solo despachamos si lo aceptas. El pago contra entrega solo aplica en Villavicencio.`;
};

/** Total a pagar cuando el envío ya se conoce; null si falta cotizarlo */
export const orderTotal = (subtotal: number, q: ShippingQuote): number | null =>
  q.method === "cotizacion_manual" ? null : subtotal + q.cost;
