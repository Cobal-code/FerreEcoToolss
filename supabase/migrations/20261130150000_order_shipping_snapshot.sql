-- Envío aplicado a cada pedido. Se guarda el resultado del cálculo (método, valor, versión de la
-- tabla, zona y pesos) para que un cambio futuro de tarifas no altere pedidos ya confirmados.
-- No modifica pedidos existentes. Idempotente.

ALTER TABLE public.post_purchase_customers
  ADD COLUMN IF NOT EXISTS shipping_method text,
  ADD COLUMN IF NOT EXISTS shipping_cost integer,
  ADD COLUMN IF NOT EXISTS shipping_details jsonb,
  ADD COLUMN IF NOT EXISTS order_total integer;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'post_purchase_customers_shipping_method_check') THEN
    ALTER TABLE public.post_purchase_customers
      ADD CONSTRAINT post_purchase_customers_shipping_method_check
      CHECK (shipping_method IS NULL OR shipping_method IN ('gratis_local', 'tarifa', 'cotizacion_manual'));
  END IF;
END $$;
