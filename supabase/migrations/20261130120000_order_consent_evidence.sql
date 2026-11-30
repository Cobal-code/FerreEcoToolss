-- Evidencia de autorizaciones por pedido (Ley 1581 de 2012).
-- Cada fila se crea solo cuando la persona confirma el pedido (o abre el borrador de WhatsApp)
-- con la casilla marcada, o cuando autoriza publicidad aparte. No se crean filas para registros
-- anteriores ni se marca ninguna autorización de forma automática. Idempotente.

CREATE TABLE IF NOT EXISTS public.order_consents (
  id bigserial PRIMARY KEY,
  order_ref uuid NOT NULL,
  channel text NOT NULL CHECK (channel IN ('formulario', 'whatsapp')),
  -- pedido_confirmado / solicitud_cotizacion: pedido registrado por el formulario
  -- borrador_whatsapp_abierto: se abrió WhatsApp con el borrador (no implica mensaje enviado ni venta)
  -- publicidad_autorizada: autorización opcional dada después del pedido
  event text NOT NULL CHECK (event IN ('pedido_confirmado', 'solicitud_cotizacion', 'borrador_whatsapp_abierto', 'publicidad_autorizada')),
  purposes text[] NOT NULL,
  consent_text_version text NOT NULL,
  consent_text text NOT NULL,
  terms_version text,
  privacy_version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT order_consents_order_event_key UNIQUE (order_ref, event)
);

CREATE INDEX IF NOT EXISTS order_consents_accepted_at_idx ON public.order_consents (accepted_at);

ALTER TABLE public.order_consents ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.order_consents FROM anon, authenticated;
REVOKE ALL ON SEQUENCE public.order_consents_id_seq FROM anon, authenticated;

-- Tipo de solicitud y versiones de los textos aceptados en el registro del pedido
ALTER TABLE public.post_purchase_customers
  ADD COLUMN IF NOT EXISTS request_type text,
  ADD COLUMN IF NOT EXISTS consent_text_version text,
  ADD COLUMN IF NOT EXISTS marketing_consent_version text;
