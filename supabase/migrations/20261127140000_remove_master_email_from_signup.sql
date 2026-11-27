-- Quita cualquier correo fijo del alta de cuentas: el acceso maestro ya no se asigna por correo.
-- Solo reemplaza la funcion; no borra ni modifica datos.

CREATE OR REPLACE FUNCTION public.clickshop_link_account_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  SELECT NEW.id, COALESCE(NULLIF(NEW.raw_user_meta_data->>'display_name', ''), split_part(COALESCE(NEW.email, ''), '@', 1))
  WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = NEW.id);

  INSERT INTO public.store_memberships (store_id, user_id)
  SELECT a.store_id, NEW.id
  FROM public.store_admin_assignments a
  WHERE lower(a.email) = lower(COALESCE(NEW.email, ''))
    AND NOT EXISTS (
      SELECT 1 FROM public.store_memberships m
      WHERE m.store_id = a.store_id AND m.user_id = NEW.id
    );

  RETURN NEW;
END;
$$;
