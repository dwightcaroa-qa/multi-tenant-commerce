ALTER TABLE public.stores ADD COLUMN address text NOT NULL DEFAULT '';
ALTER TABLE public.stores ADD CONSTRAINT stores_address_length CHECK (length(address) <= 500);
CREATE FUNCTION public.provision_addressed_store(store_name text, store_slug text, admin_email text, contact_phone text, type_id text, local_address text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE target uuid;
BEGIN
 IF NOT public.is_master() THEN RAISE EXCEPTION 'Acceso restringido'; END IF;
 IF local_address IS NULL OR length(local_address)>500 THEN RAISE EXCEPTION 'Dirección del local inválida'; END IF;
 target := public.provision_typed_store(store_name,store_slug,admin_email,contact_phone,type_id);
 UPDATE public.stores SET address=trim(local_address) WHERE id=target;
 RETURN target;
END;
$$;
REVOKE ALL ON FUNCTION public.provision_addressed_store(text,text,text,text,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.provision_addressed_store(text,text,text,text,text,text) TO authenticated, service_role;