import { useEffect, useState } from "react";
import { ExternalLink, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/reviews/StarRating";
import { supabase } from "@/integrations/supabase/client";
import { useInView } from "@/hooks/useInView";

interface GoogleReview {
  author: string;
  authorUrl: string | null;
  photoUrl: string | null;
  rating: number;
  relativeTime: string;
  text: string;
  reviewUrl: string | null;
}

interface GoogleReviewsData {
  available: boolean;
  rating?: number | null;
  totalReviews?: number;
  placeUrl?: string | null;
  reviewLink?: string | null;
  reviews?: GoogleReview[];
}

/** Logo "G" de Google (atribución de las reseñas) */
const GoogleLogo = ({ className = "h-6 w-6" }: { className?: string }) => (
  <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" />
  </svg>
);

const AuthorPhoto = ({ review }: { review: GoogleReview }) => {
  const [failed, setFailed] = useState(false);
  if (!review.photoUrl || failed) {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary" aria-hidden="true">
        {review.author.charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={review.photoUrl}
      alt=""
      width={40}
      height={40}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-10 w-10 shrink-0 rounded-full object-cover"
    />
  );
};

/**
 * Reseñas del local en Google, al final de Inicio. Los datos vienen de la función del servidor
 * google-reviews (Places API con caché de 24 horas); las claves nunca llegan al navegador.
 * Si no hay claves, Google falla o no hay reseñas, la sección no se muestra.
 */
export const GoogleReviews = () => {
  const { ref, inView } = useInView<HTMLDivElement>("400px");
  const [data, setData] = useState<GoogleReviewsData | null>(null);

  useEffect(() => {
    if (!inView || data) return;
    let cancelled = false;
    supabase.functions
      .invoke<GoogleReviewsData>("google-reviews", { method: "GET" })
      .then(({ data: res, error }) => {
        if (cancelled) return;
        setData(!error && res ? res : { available: false });
      })
      .catch(() => {
        if (!cancelled) setData({ available: false });
      });
    return () => {
      cancelled = true;
    };
  }, [inView, data]);

  const reviews = data?.reviews ?? [];
  const show = data?.available && (reviews.length > 0 || (data.rating ?? 0) > 0);
  const reviewHref = data?.reviewLink || data?.placeUrl || null;

  // Marcador invisible para detectar cuándo se acerca la sección (no ocupa espacio)
  if (!show) return <div ref={ref} aria-hidden="true" />;

  return (
    <section className="pb-16 md:pb-24" aria-labelledby="google-reviews">
      <div ref={ref} className="container mx-auto px-4">
        <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-soft sm:p-8">
          {/* Encabezado de confianza */}
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-border/70">
                <GoogleLogo className="h-7 w-7" />
              </span>
              <div>
                <h2 id="google-reviews" className="font-display text-[1.75rem] font-extrabold leading-tight sm:text-3xl md:text-4xl">
                  Lo que dicen nuestros clientes en Google
                </h2>
                {data.rating ? (
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-display text-3xl font-extrabold tabular-nums">{data.rating.toFixed(1).replace(".", ",")}</span>
                    <StarRating rating={data.rating} size="md" />
                    <span className="text-sm text-muted-foreground">
                      {data.totalReviews?.toLocaleString("es-CO")} {data.totalReviews === 1 ? "opinión" : "opiniones"} en Google
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
            {reviewHref && (
              <Button asChild size="lg" className="w-full shrink-0 sm:w-fit">
                <a href={reviewHref} target="_blank" rel="noopener noreferrer">
                  <Star className="h-5 w-5" aria-hidden="true" />
                  Califícanos en Google
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              </Button>
            )}
          </div>

          {/* Reseñas: carrusel deslizable en celular, fila completa en pantallas grandes */}
          {reviews.length > 0 && (
            <ul
              className="no-scrollbar -mx-6 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 sm:-mx-8 sm:px-8 xl:mx-0 xl:grid xl:grid-cols-5 xl:overflow-visible xl:px-0"
              aria-label="Reseñas recientes en Google"
            >
              {reviews.map((review, i) => (
                <li
                  key={`${review.author}-${i}`}
                  className="flex w-[85%] shrink-0 snap-start flex-col gap-3 rounded-2xl border border-border/70 bg-background p-5 sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)] xl:w-auto"
                >
                  <div className="flex items-center gap-3">
                    <AuthorPhoto review={review} />
                    <div className="min-w-0">
                      {review.authorUrl ? (
                        <a
                          href={review.authorUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block truncate text-sm font-semibold hover:underline"
                        >
                          {review.author}
                        </a>
                      ) : (
                        <p className="truncate text-sm font-semibold">{review.author}</p>
                      )}
                      <p className="text-xs text-muted-foreground">{review.relativeTime}</p>
                    </div>
                  </div>
                  <StarRating rating={review.rating} size="sm" />
                  {review.text && <p className="line-clamp-6 text-sm leading-relaxed text-foreground">{review.text}</p>}
                  {review.reviewUrl && (
                    <a
                      href={review.reviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-2 hover:underline"
                    >
                      Ver en Google
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
            <GoogleLogo className="h-3.5 w-3.5" />
            Reseñas publicadas por clientes en Google Maps.
          </p>
        </div>
      </div>
    </section>
  );
};
