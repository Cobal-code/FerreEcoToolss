// ═══════════════════════════════════════════════════════════════════════════
// CÁLCULO DE ENVÍO — fuente única para el sitio y el servidor
// ═══════════════════════════════════════════════════════════════════════════
//
// El sitio muestra el envío con estas reglas y el servidor lo vuelve a calcular con las mismas
// al registrar el pedido (si no coincide, el pedido no se registra). El pedido guarda la versión
// y el resultado aplicado, así un cambio futuro de tarifas no altera pedidos ya confirmados.
//
// Mientras un valor esté en `null`, los envíos nacionales siguen como "cotización manual".
// NO se usan valores de ejemplo: todo lo pendiente debe definirlo la tienda con su transportadora.
//
// Cómo se calcula (nunca por número de artículos):
//   peso real     = Σ (peso con empaque de cada producto × cantidad) + embalaje del pedido
//   volumen       = Σ (largo × ancho × alto con empaque × cantidad) × holgura de embalaje
//   peso volumen  = volumen ÷ divisor volumétrico de la transportadora
//   peso a cobrar = el mayor de los dos → se busca en la tabla de rangos de la zona del destino
//
// Pasa a cotización manual si: el destino es especial, el pedido trae un producto voluminoso,
// falta el peso/medidas con empaque de algún producto, el paquete supera los límites, el destino
// no tiene zona o el peso no cabe en ningún rango.

export interface PackageData {
  /** Peso con empaque, en kg */
  weightKg: number;
  /** Medidas con empaque, en cm */
  lengthCm: number;
  widthCm: number;
  heightCm: number;
}

export interface RateRange {
  /** Límite superior del rango de peso a cobrar, en kg (incluido) */
  upToKg: number;
  /** Valor del envío en COP */
  price: number;
}

export interface ShippingZone {
  id: string;
  name: string;
  /** Departamentos completos o municipios concretos de un departamento */
  destinations: { department: string; cities?: string[] }[];
  rates: RateRange[];
}

export interface ShippingConfig {
  /** Versión de la tabla publicada (p. ej. "2026-12-01"). null = sin tarifas automáticas */
  version: string | null;
  /** Envío gratis y pago contra entrega */
  localFree: { department: string; cities: string[] };
  /** Divisor volumétrico (cm³ por kg) que usa la transportadora. PENDIENTE */
  volumetricDivisor: number | null;
  /** Peso del embalaje que se suma a cada pedido, en kg. PENDIENTE */
  packagingAllowanceKg: number | null;
  /** Holgura de volumen por embalaje (1 = sin holgura). PENDIENTE */
  packingFactor: number | null;
  /** Límites para tarifa automática; por encima se cotiza a mano. PENDIENTES */
  limits: { maxBillableKg: number | null; maxSideCm: number | null };
  /** Zonas con su tabla de rangos de peso. PENDIENTE: ninguna definida */
  zones: ShippingZone[];
  /** Destinos que siempre se cotizan a mano (p. ej. zonas de difícil acceso). PENDIENTE */
  specialDestinations: { department: string; cities?: string[]; reason: string }[];
  /** Productos que siempre se cotizan a mano por su tamaño. PENDIENTE */
  bulkyProductIds: number[];
}

export const SHIPPING_CONFIG: ShippingConfig = {
  version: null,
  localFree: { department: "Meta", cities: ["Villavicencio"] },
  volumetricDivisor: null,
  packagingAllowanceKg: null,
  packingFactor: null,
  limits: { maxBillableKg: null, maxSideCm: null },
  zones: [],
  specialDestinations: [],
  bulkyProductIds: [],
};

/**
 * Peso y medidas CON EMPAQUE por id de producto. PENDIENTE: ninguno confirmado.
 *
 * Revisión de las fichas (30-nov-2026): ninguna trae peso y medidas con empaque.
 * Solo algunas indican el peso del producto suelto, que no sirve para cobrar envío:
 *   #3 Pistola para pintar Truper: 626 g · #21 Pulidora 2000W 7": 5,4 kg · #34 Casco: 350 g
 *   #45 Plomada: 225 g · #49 Martillo demoledor: 7 kg aprox. · #19 estuche 24 × 12 × 4 cm (sin peso)
 * Hay que pesar y medir cada producto empacado y registrarlo aquí.
 */
export const PRODUCT_PACKAGES: Record<number, PackageData> = {};

export type ShippingMethod = "gratis_local" | "tarifa" | "cotizacion_manual";

export type ManualReason =
  | "sin_destino"
  | "destino_especial"
  | "tarifas_pendientes"
  | "producto_voluminoso"
  | "datos_de_producto_pendientes"
  | "fuera_de_rango"
  | "destino_sin_tarifa";

export type ShippingQuote =
  | { method: "gratis_local"; cost: 0 }
  | {
      method: "tarifa";
      cost: number;
      configVersion: string;
      zoneId: string;
      zoneName: string;
      actualKg: number;
      volumetricKg: number;
      billableKg: number;
      rateUpToKg: number;
    }
  | { method: "cotizacion_manual"; cost: null; reason: ManualReason; productIds?: number[] };

export interface Destination {
  department: string;
  city: string;
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();

const matches = (dest: Destination, rule: { department: string; cities?: string[] }) =>
  norm(rule.department) === norm(dest.department) &&
  (!rule.cities || rule.cities.length === 0 || rule.cities.some((c) => norm(c) === norm(dest.city)));

/** "Ciudad, Departamento" → destino */
export const parseDestination = (cityLine: string): Destination => {
  const [city = "", ...rest] = cityLine.split(",");
  return { city: city.trim(), department: rest.join(",").trim() };
};

const round1 = (n: number) => Math.ceil(n * 10) / 10;

export const quoteShipping = (
  items: { id: number; quantity: number }[],
  dest: Destination | null,
  config: ShippingConfig = SHIPPING_CONFIG,
  packages: Record<number, PackageData> = PRODUCT_PACKAGES,
): ShippingQuote => {
  const manual = (reason: ManualReason, productIds?: number[]): ShippingQuote => ({
    method: "cotizacion_manual",
    cost: null,
    reason,
    ...(productIds ? { productIds } : {}),
  });

  if (!dest || !dest.city || !dest.department) return manual("sin_destino");
  if (matches(dest, config.localFree)) return { method: "gratis_local", cost: 0 };
  if (config.specialDestinations.some((d) => matches(dest, d))) return manual("destino_especial");

  const { version, volumetricDivisor, packagingAllowanceKg, packingFactor, limits } = config;
  if (!version || volumetricDivisor == null || packagingAllowanceKg == null || packingFactor == null || config.zones.length === 0) {
    return manual("tarifas_pendientes");
  }

  const bulky = items.filter((i) => config.bulkyProductIds.includes(i.id)).map((i) => i.id);
  if (bulky.length) return manual("producto_voluminoso", bulky);

  const missing = items.filter((i) => !packages[i.id]).map((i) => i.id);
  if (missing.length) return manual("datos_de_producto_pendientes", missing);

  let actual = packagingAllowanceKg;
  let volume = 0;
  for (const item of items) {
    const p = packages[item.id];
    if (limits.maxSideCm != null && Math.max(p.lengthCm, p.widthCm, p.heightCm) > limits.maxSideCm) {
      return manual("fuera_de_rango", [item.id]);
    }
    actual += p.weightKg * item.quantity;
    volume += p.lengthCm * p.widthCm * p.heightCm * item.quantity;
  }
  const volumetric = (volume * packingFactor) / volumetricDivisor;
  const billable = round1(Math.max(actual, volumetric));
  if (limits.maxBillableKg != null && billable > limits.maxBillableKg) return manual("fuera_de_rango");

  // Un municipio concreto tiene prioridad sobre el departamento completo
  const zone =
    config.zones.find((z) => z.destinations.some((d) => d.cities?.length && matches(dest, d))) ??
    config.zones.find((z) => z.destinations.some((d) => !d.cities?.length && matches(dest, d)));
  if (!zone) return manual("destino_sin_tarifa");

  const rate = [...zone.rates].sort((a, b) => a.upToKg - b.upToKg).find((r) => billable <= r.upToKg);
  if (!rate) return manual("fuera_de_rango");

  return {
    method: "tarifa",
    cost: rate.price,
    configVersion: version,
    zoneId: zone.id,
    zoneName: zone.name,
    actualKg: round1(actual),
    volumetricKg: round1(volumetric),
    billableKg: billable,
    rateUpToKg: rate.upToKg,
  };
};

/** Pedido definitivo (envío conocido) o solicitud de cotización (envío por acordar) */
export const requestTypeFor = (quote: ShippingQuote): "pedido" | "cotizacion" =>
  quote.method === "cotizacion_manual" ? "cotizacion" : "pedido";
