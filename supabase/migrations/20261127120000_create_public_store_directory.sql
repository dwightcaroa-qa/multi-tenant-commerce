-- Directorio publico de tiendas: solo expone datos que no son sensibles
-- (id, enlace, nombre, logo y tipo). WhatsApp, direccion y configuracion interna no salen.
CREATE OR REPLACE FUNCTION public.public_store_directory()
RETURNS TABLE (id uuid, slug text, name text, logo_path text, store_type text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.id, s.slug, s.name, s.logo_path, s.store_type
  FROM public.stores s
  WHERE s.admin_access_suspended = false
  ORDER BY s.name;
$$;

REVOKE ALL ON FUNCTION public.public_store_directory() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_store_directory() TO anon, authenticated;
