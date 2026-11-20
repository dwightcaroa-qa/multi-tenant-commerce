DROP POLICY IF EXISTS public_settings ON public.store_settings;
DROP POLICY IF EXISTS admin_settings_insert ON public.store_settings;
DROP POLICY IF EXISTS admin_settings_update ON public.store_settings;
REVOKE ALL ON public.store_settings FROM anon, authenticated;
GRANT SELECT ON public.store_settings TO authenticated;
CREATE POLICY master_legacy_settings_read ON public.store_settings FOR SELECT TO authenticated USING (public.is_master());
COMMENT ON TABLE public.store_settings IS 'DEPRECATED: replaced by tenant-scoped stores; master-only historical read access';
DROP POLICY IF EXISTS public_catalog ON public.product_overrides;
DROP POLICY IF EXISTS admin_catalog_insert ON public.product_overrides;
DROP POLICY IF EXISTS admin_catalog_update ON public.product_overrides;
REVOKE ALL ON public.product_overrides FROM anon, authenticated;
GRANT SELECT ON public.product_overrides TO authenticated;
CREATE POLICY master_legacy_catalog_read ON public.product_overrides FOR SELECT TO authenticated USING (public.is_master());
COMMENT ON TABLE public.product_overrides IS 'DEPRECATED: replaced by tenant-scoped store_products; master-only historical read access';
DROP POLICY IF EXISTS public_stores ON public.stores;
REVOKE SELECT ON public.stores FROM anon;
CREATE POLICY managed_store_read ON public.stores FOR SELECT TO authenticated USING (public.manages_store(id));
CREATE OR REPLACE FUNCTION public.get_public_store(store_slug text)
RETURNS TABLE (id uuid, slug text, name text, whatsapp text, logo_path text, design jsonb, legacy_samples boolean, store_type text, modules jsonb, product_fields jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
 SELECT s.id,s.slug,s.name,s.whatsapp,s.logo_path,s.design,s.legacy_samples,s.store_type,s.modules,s.product_fields
 FROM public.stores s WHERE s.slug=store_slug AND store_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(store_slug)<=80
$function$;
REVOKE ALL ON FUNCTION public.get_public_store(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_store(text) TO anon,authenticated,service_role;
DROP POLICY IF EXISTS read_types ON public.store_types;
REVOKE SELECT ON public.store_types FROM anon;
CREATE POLICY master_types_read ON public.store_types FOR SELECT TO authenticated USING (public.is_master());
DROP POLICY IF EXISTS read_modules ON public.platform_modules;
REVOKE SELECT ON public.platform_modules FROM anon;
CREATE POLICY authenticated_modules_read ON public.platform_modules FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
REVOKE EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) FROM PUBLIC,anon;
REVOKE EXECUTE ON FUNCTION public.manages_store(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.manages_store(uuid) TO authenticated,service_role;