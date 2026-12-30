DROP FUNCTION IF EXISTS public.public_store_directory();

-- Directorio publico de tiendas: solo datos que ya son visibles en cada vitrina
-- (logo, portada, redes sociales y foto de un profesional como respaldo de imagen).
CREATE FUNCTION public.public_store_directory()
RETURNS TABLE (id uuid, slug text, name text, logo_path text, store_type text, hero_path text, instagram text, tiktok text, facebook text, portfolio_path text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.id, s.slug, s.name, s.logo_path, s.store_type,
    COALESCE(s.design->>'heroImage', ''),
    COALESCE(s.design->>'instagram', ''),
    COALESCE(s.design->>'tiktok', ''),
    COALESCE(s.design->>'facebook', ''),
    COALESCE((SELECT p.photo FROM public.store_professionals p
              WHERE p.store_id = s.id AND p.active AND p.photo <> ''
              ORDER BY p.created_at, p.id LIMIT 1), '')
  FROM public.stores s
  WHERE s.admin_access_suspended = false
  ORDER BY s.name;
$$;

REVOKE ALL ON FUNCTION public.public_store_directory() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_store_directory() TO anon, authenticated;