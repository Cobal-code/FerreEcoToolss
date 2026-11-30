// Cálculos del resumen de compra compartidos por el carrito, el checkout y la confirmación.
// Los precios salen siempre del catálogo (src/data/products.ts); el servidor vuelve a
// validarlos con supabase/functions/_shared/products.ts antes de registrar el pedido.

import type { CartItem } from "@/contexts/CartContext";
import type { ShippingQuote } from "@/lib/shipping";

export interface OrderLine {
  id: number;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  /** Ahorro de la línea frente al precio antes de la oferta */
  lineSavings: number;
}

export interface OrderSummary {
  lines: OrderLine[];
  itemCount: number;
  /** Suma de los productos a precio de oferta (lo que se paga por productos) */
  subtotal: number;
  /** Ahorro total frente a los precios antes de oferta (ya incluido en el subtotal) */
  savings: number;
}

export const formatCOP = (value: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(value);

export const buildOrderSummary = (cart: CartItem[]): OrderSummary => {
  const lines = cart.map((item) => {
    const lineTotal = item.price * item.quantity;
    const lineSavings =
      item.isOnSale && item.originalPrice && item.originalPrice > item.price
        ? (item.originalPrice - item.price) * item.quantity
        : 0;
    return { id: item.id, name: item.name, quantity: item.quantity, unitPrice: item.price, lineTotal, lineSavings };
  });
  return {
    lines,
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal: lines.reduce((n, l) => n + l.lineTotal, 0),
    savings: lines.reduce((n, l) => n + l.lineSavings, 0),
  };
};

/** Pedido guardado para la página de confirmación (comprobante imprimible) */
export interface StoredOrder {
  orderRef: string;
  createdAt: string;
  channel: "formulario";
  /** pedido: Villavicencio (contra entrega); cotizacion: envío nacional por acordar */
  requestType: "pedido" | "cotizacion";
  customer: { fullName: string; phone: string; address: string; city: string; notes?: string };
  summary: OrderSummary;
  /** Envío aplicado al pedido (el mismo que validó el servidor) */
  shipping: ShippingQuote;
  /** Productos + envío; null si el envío está por cotizar */
  total: number | null;
  termsVersion: string;
  privacyVersion: string;
  consentTextVersion: string;
}

const LAST_ORDER_KEY = "ferreecotools-last-order";

export const saveLastOrder = (order: StoredOrder) => {
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  } catch {
    /* el comprobante es una comodidad: si el navegador no permite guardar, se omite */
  }
};

export const readLastOrder = (): StoredOrder | null => {
  try {
    const raw = sessionStorage.getItem(LAST_ORDER_KEY);
    return raw ? (JSON.parse(raw) as StoredOrder) : null;
  } catch {
    return null;
  }
};

/** Código corto legible del pedido a partir de su identificador */
export const shortOrderCode = (orderRef: string) => orderRef.replace(/-/g, "").slice(0, 8).toUpperCase();
