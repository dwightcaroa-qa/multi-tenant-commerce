-- Acceso automatico por cuenta al registrarse:
--  1) recibe su perfil;
--  2) recibe acceso a cada tienda cuyo administrador tenga ese correo.
-- No borra ni modifica datos existentes: solo inserta lo que falta.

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

CREATE TRIGGER clickshop_link_account_access_on_signup
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.clickshop_link_account_access();

-- Cuentas que ya existen: perfil y acceso a sus tiendas.
INSERT INTO public.profiles (id, display_name)
SELECT u.id, COALESCE(NULLIF(u.raw_user_meta_data->>'display_name', ''), split_part(COALESCE(u.email, ''), '@', 1))
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id);

INSERT INTO public.store_memberships (store_id, user_id)
SELECT DISTINCT a.store_id, u.id
FROM public.store_admin_assignments a
JOIN auth.users u ON lower(u.email) = lower(a.email)
WHERE NOT EXISTS (
  SELECT 1 FROM public.store_memberships m
  WHERE m.store_id = a.store_id AND m.user_id = u.id
);
