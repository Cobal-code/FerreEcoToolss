// URLs amigables y textos para buscadores (título y meta descripción).
// Lo usan las páginas en el navegador y el script de compilación que genera
// el HTML de cada producto y el sitemap, así ambos dicen exactamente lo mismo.

import type { Product } from "@/contexts/CartContext";
import { PRODUCT_SLUGS } from "@/data/productSlugs";
import { toPlainText } from "@/lib/plainText";

export const SITE_URL = "https://ferreecotools.com";
export const SITE_NAME = "FerreEcoTools";
export const DEFAULT_TITLE = "FerreEcoTools - Herramientas y Materiales de Construcción";
export const DEFAULT_DESCRIPTION =
  "Ferretería en Villavicencio: herramientas manuales y eléctricas, bombas, hidrolavadoras, medición y seguridad. Pago contra entrega en Villavicencio y envíos a toda Colombia.";
export const DEFAULT_IMAGE = `${SITE_URL}/favicon.png`;

/** Convierte un texto en slug: minúsculas, sin tildes y con guiones */
export const slugify = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const getProductSlug = (product: Pick<Product, "id" | "name">): string =>
  PRODUCT_SLUGS[product.id] ?? `${slugify(product.name)}-${product.id}`;

export const getProductPath = (product: Pick<Product, "id" | "name">): string =>
  `/producto/${getProductSlug(product)}`;

/** Busca un producto por slug; acepta también el id numérico de los enlaces antiguos */
export const findProductByParam = <T extends Pick<Product, "id" | "name">>(list: T[], param: string | undefined): T | undefined => {
  if (!param) return undefined;
  if (/^\d+$/.test(param)) return list.find((p) => p.id === Number(param));
  return list.find((p) => getProductSlug(p) === param);
};

/** Recorta a `max` caracteres: prefiere terminar en una frase completa; si no, corta en una palabra con "…" */
const truncate = (text: string, max: number): string => {
  const clean = text.trim().replace(/\s+/g, " ");
  const strip = (s: string) => s.replace(/[,.;:\s\-–]+$/, "");
  if (clean.length <= max) return `${strip(clean)}.`;
  const head = clean.slice(0, max);
  const sentenceEnd = head.lastIndexOf(". ");
  if (sentenceEnd >= max * 0.5) return `${strip(head.slice(0, sentenceEnd))}.`;
  return `${strip(head.slice(0, head.lastIndexOf(" ", max - 1)))}…`;
};

const formatCOP = (price: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(price);

export const getProductTitle = (product: Product): string => `${product.name} | ${SITE_NAME}`;

/** Meta descripción única por producto (máx. ~160 caracteres) */
export const getProductDescription = (product: Product): string => {
  const summary = toPlainText(product.shortDescription || product.description || "");
  const tail = ` Precio: ${formatCOP(product.price)}. Pago contra entrega en Villavicencio y envíos a toda Colombia.`;
  return `${truncate(summary, 160 - tail.length)}${tail}`;
};

/** Meta descripción de cada categoría de la tienda */
export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "Herramientas Manuales":
    "Herramientas manuales en Villavicencio: juegos de copas, destornilladores, alicates, pinzas de presión y más de Truper, Total, Stanley y Pretul.",
  "Herramientas Eléctricas":
    "Herramientas eléctricas en Villavicencio: taladros, pulidoras, rotomartillos, lijadoras y pistolas de pintar Total y Truper, además de réplicas tipo DeWalt y Bosch.",
  "Bombas e Hidrolavadoras":
    "Electrobombas Truper y Pretul e hidrolavadoras Total en Villavicencio. Bombas de agua para casa y finca, envíos a toda Colombia.",
  Sujeción: "Herramientas de sujeción: hombre solo, alicates y pinzas de presión Truper y Stanley. Compra en FerreEcoTools, Villavicencio.",
  Medición: "Herramientas de medición: flexómetros, plomadas y transportadores digitales. Compra en FerreEcoTools con envíos a toda Colombia.",
  Seguridad:
    "Seguridad industrial y antirrobo: caretas para soldar, gafas, cascos, guantes, candados Yale y candados con alarma. FerreEcoTools, Villavicencio.",
  Hogar: "Para el hogar: licuadoras, ventiladores Corona, registros de ducha Gerfor, multitomas Mercury y bases para electrodomésticos. FerreEcoTools, Villavicencio.",
};

export const getCategoryTitle = (category: string): string => `${category} | ${SITE_NAME}`;
