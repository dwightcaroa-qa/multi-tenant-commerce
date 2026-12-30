DROP FUNCTION IF EXISTS public.get_public_store(text);

CREATE FUNCTION public.get_public_store(store_slug text)
RETURNS TABLE (id uuid, slug text, name text, whatsapp text, logo_path text, design jsonb, legacy_samples boolean, store_type text, modules jsonb, product_fields jsonb, address text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
 SELECT s.id,s.slug,s.name,s.whatsapp,s.logo_path,s.design,s.legacy_samples,s.store_type,s.modules,s.product_fields,s.address
 FROM public.stores s WHERE s.slug=store_slug AND store_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(store_slug)<=80
$function$;

REVOKE ALL ON FUNCTION public.get_public_store(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_store(text) TO anon,authenticated,service_role;