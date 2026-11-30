import { useSyncExternalStore } from "react";

// Destino elegido en el carrito, compartido con el checkout. Solo vive en memoria (no se guarda
// en el navegador ni se envía a ningún servidor hasta confirmar el pedido).
export interface DestinationValue {
  department: string;
  city: string;
}

let current: DestinationValue = { department: "", city: "" };
const listeners = new Set<() => void>();

export const setShippingDestination = (next: DestinationValue) => {
  if (next.department === current.department && next.city === current.city) return;
  current = next;
  listeners.forEach((l) => l());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useShippingDestination = () => useSyncExternalStore(subscribe, () => current, () => current);
