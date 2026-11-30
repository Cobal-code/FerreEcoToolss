-- Corrige el cifrado de datos personales: pgcrypto está instalado en el esquema "extensions",
-- pero encrypt_pii/decrypt_pii tenían search_path = public, así que pgp_sym_encrypt no existía
-- para ellas y todo pedido contra entrega fallaba al guardarse. Se califica el esquema de forma
-- explícita y se conservan los permisos (solo service_role). Idempotente.

CREATE OR REPLACE FUNCTION public.encrypt_pii(plaintext text, encryption_key text)
RETURNS bytea
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  IF plaintext IS NULL OR plaintext = '' THEN
    RETURN NULL;
  END IF;
  RETURN extensions.pgp_sym_encrypt(plaintext, encryption_key);
END;
$function$;

CREATE OR REPLACE FUNCTION public.decrypt_pii(encrypted_data bytea, encryption_key text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $function$
BEGIN
  IF encrypted_data IS NULL THEN
    RETURN NULL;
  END IF;
  RETURN extensions.pgp_sym_decrypt(encrypted_data, encryption_key);
EXCEPTION
  WHEN OTHERS THEN
    RETURN '[ENCRYPTED]';
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.encrypt_pii(text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.decrypt_pii(bytea, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.encrypt_pii(text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.decrypt_pii(bytea, text) TO service_role;
