import type { Product } from "@/contexts/CartContext";

/**
 * Término de garantía publicado en la ficha del producto (tabla "| Garantía | … |" o
 * línea "Garantía: …"), tal como lo indica el fabricante o el empaque.
 * Devuelve null si la ficha no lo informa: en ese caso aplica la garantía legal de 1 año.
 */
export const getStatedWarranty = (product: Pick<Product, "description">): string | null => {
  const text = product.description ?? "";
  const match =
    text.match(/\|\s*Garant[ií]a\s*\|\s*([^|\n]+?)\s*\|/i) ?? text.match(/Garant[ií]a\s*:\s*([^\n]+)/i);
  if (!match) return null;
  return match[1].replace(/\*\*/g, "").trim();
};
