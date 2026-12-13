-- Caché de las reseñas de Google del local (función google-reviews).
-- Una sola fila: se consulta la Places API (New) como máximo una vez cada 24 horas
-- y todas las visitas leen esta copia. Solo el servidor (service_role) puede leerla
-- o escribirla. Idempotente.

CREATE TABLE IF NOT EXISTS public.google_reviews_cache (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  place_id text NOT NULL,
  payload jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.google_reviews_cache ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.google_reviews_cache FROM anon, authenticated;
