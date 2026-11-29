/**
 * Campaña de ofertas con fecha real de finalización.
 *
 * Los relojes de cuenta regresiva solo se muestran mientras haya una campaña
 * activa (por ejemplo, un fin de semana de descuentos). Fuera de campaña, los
 * productos en oferta conservan su precio rebajado, pero sin reloj.
 *
 * Para activar una campaña, pon la fecha y hora de cierre (hora de Colombia):
 *   export const SALE_CAMPAIGN = { name: "Fin de semana de descuentos", endsAt: "2026-12-07T23:59:59-05:00" };
 * Para desactivarla, déjala en null. Cuando la fecha pasa, los relojes desaparecen solos.
 */
export const SALE_CAMPAIGN: { name: string; endsAt: string } | null = null;

/** Fecha de cierre de la campaña activa, o null si no hay campaña en curso */
export function getCampaignEndDate(now: number = Date.now()): Date | null {
  if (!SALE_CAMPAIGN) return null;
  const end = new Date(SALE_CAMPAIGN.endsAt);
  if (Number.isNaN(end.getTime()) || end.getTime() <= now) return null;
  return end;
}

/** Tiempo restante hasta una fecha, desglosado */
export function getTimeRemaining(endDate: Date): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
} {
  const difference = endDate.getTime() - Date.now();
  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }
  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((difference % (1000 * 60)) / 1000),
    isExpired: false,
  };
}
