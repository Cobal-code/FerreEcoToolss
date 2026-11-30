-- Pedidos contra entrega: prueba de autorización (Ley 1581), pedidos sin duplicados,
-- un solo aviso por pedido y límite de envíos persistente. Idempotente: se puede ejecutar
-- más de una vez en el SQL Editor de Supabase.

-- 1) Evidencia de autorización e idempotencia del pedido
ALTER TABLE public.post_purchase_customers
  ADD COLUMN IF NOT EXISTS order_ref uuid,
  ADD COLUMN IF NOT EXISTS data_consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz,
  ADD COLUMN IF NOT EXISTS privacy_policy_version text,
  ADD COLUMN IF NOT EXISTS terms_version text,
  ADD COLUMN IF NOT EXISTS consent_source text,
  ADD COLUMN IF NOT EXISTS marketing_consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS marketing_revoked_at timestamptz,
  ADD COLUMN IF NOT EXISTS order_subtotal integer,
  ADD COLUMN IF NOT EXISTS order_email_sent_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS post_purchase_customers_order_ref_key
  ON public.post_purchase_customers (order_ref);

-- 2) Las casillas de promociones anteriores venían marcadas por defecto: no son un
--    consentimiento válido. Se desactivan los registros sin fecha de autorización expresa.
UPDATE public.post_purchase_customers
SET accepts_promotions = false
WHERE accepts_promotions = true
  AND marketing_consent_at IS NULL;

-- 3) Límite de envíos persistente entre instancias de las funciones.
--    La clave es un hash de la IP (no se guarda la IP en claro).
CREATE TABLE IF NOT EXISTS public.rate_limit_events (
  id bigserial PRIMARY KEY,
  bucket text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_limit_events_bucket_created_idx
  ON public.rate_limit_events (bucket, created_at);
ALTER TABLE public.rate_limit_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rate_limit_events FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.hit_rate_limit(p_bucket text, p_max integer, p_window_seconds integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  recent integer;
BEGIN
  DELETE FROM public.rate_limit_events
  WHERE bucket = p_bucket AND created_at < now() - make_interval(secs => p_window_seconds);

  SELECT count(*) INTO recent
  FROM public.rate_limit_events
  WHERE bucket = p_bucket AND created_at >= now() - make_interval(secs => p_window_seconds);

  IF recent >= p_max THEN
    RETURN false;
  END IF;

  INSERT INTO public.rate_limit_events (bucket) VALUES (p_bucket);
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.hit_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hit_rate_limit(text, integer, integer) TO service_role;

-- Limpieza de eventos viejos de cualquier clave (se puede programar o ejecutar a mano)
CREATE OR REPLACE FUNCTION public.purge_rate_limit_events()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.rate_limit_events WHERE created_at < now() - interval '1 day';
$$;
REVOKE ALL ON FUNCTION public.purge_rate_limit_events() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_rate_limit_events() TO service_role;

-- 4) Las funciones de cifrado solo deben poder llamarse desde el servidor
DO $$
DECLARE f record;
BEGIN
  FOR f IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname IN ('encrypt_pii', 'decrypt_pii')
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', f.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', f.sig);
  END LOOP;
END $$;

-- 5) Reseñas: marca de compra verificada. La activa la tienda manualmente (Table Editor)
--    solo cuando tiene evidencia de la compra; nunca se calcula ni se asume.
ALTER TABLE public.product_reviews
  ADD COLUMN IF NOT EXISTS is_verified_purchase boolean NOT NULL DEFAULT false;

DROP FUNCTION IF EXISTS public.get_public_reviews(integer);
CREATE FUNCTION public.get_public_reviews(p_product_id integer)
RETURNS TABLE(
  id uuid,
  product_id integer,
  customer_name text,
  rating numeric,
  review_text text,
  created_at timestamptz,
  updated_at timestamptz,
  is_verified_purchase boolean
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT pr.id, pr.product_id, pr.customer_name, pr.rating, pr.review_text,
         pr.created_at, pr.updated_at, pr.is_verified_purchase
  FROM public.product_reviews pr
  WHERE pr.product_id = p_product_id
    AND pr.is_approved = true
  ORDER BY pr.created_at DESC
  LIMIT 100;
$function$;
GRANT EXECUTE ON FUNCTION public.get_public_reviews(integer) TO anon, authenticated, service_role;
