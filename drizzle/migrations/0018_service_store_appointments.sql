CREATE TABLE public.store_professionals (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), store_id uuid NOT NULL REFERENCES public.stores(id), name text NOT NULL, specialty text NOT NULL DEFAULT '', bio text NOT NULL DEFAULT '', photo text NOT NULL DEFAULT '', samples jsonb NOT NULL DEFAULT '[]', price integer NOT NULL DEFAULT 0 CHECK(price>=0), duration_minutes integer NOT NULL DEFAULT 60 CHECK(duration_minutes BETWEEN 5 AND 480), active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(store_id,id)
);
CREATE INDEX store_professionals_store_idx ON public.store_professionals(store_id,created_at);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.store_professionals TO authenticated;
GRANT SELECT ON public.store_professionals TO anon;
GRANT ALL ON public.store_professionals TO service_role;
ALTER TABLE public.store_professionals ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.is_service_store(target uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.stores WHERE id=target AND store_type='servicio') $$;
REVOKE ALL ON FUNCTION public.is_service_store(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_service_store(uuid) TO anon,authenticated,service_role;
CREATE POLICY public_professional_read ON public.store_professionals FOR SELECT TO anon USING(active AND public.is_service_store(store_id));
CREATE POLICY managed_professional_read ON public.store_professionals FOR SELECT TO authenticated USING(public.manages_store(store_id) OR (active AND public.is_service_store(store_id)));
CREATE POLICY managed_professional_insert ON public.store_professionals FOR INSERT TO authenticated WITH CHECK(public.manages_store(store_id) AND public.is_service_store(store_id));
CREATE POLICY managed_professional_update ON public.store_professionals FOR UPDATE TO authenticated USING(public.manages_store(store_id)) WITH CHECK(public.manages_store(store_id));
CREATE POLICY managed_professional_delete ON public.store_professionals FOR DELETE TO authenticated USING(public.manages_store(store_id));
CREATE TABLE public.store_service_slots (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), store_id uuid NOT NULL REFERENCES public.stores(id), professional_id uuid NOT NULL, starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL, enabled boolean NOT NULL DEFAULT true,
 FOREIGN KEY(store_id,professional_id) REFERENCES public.store_professionals(store_id,id), UNIQUE(store_id,id)
);
CREATE INDEX store_service_slots_store_idx ON public.store_service_slots(store_id,starts_at);
CREATE INDEX store_service_slots_prof_idx ON public.store_service_slots(professional_id,starts_at);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.store_service_slots TO authenticated;
GRANT ALL ON public.store_service_slots TO service_role;
ALTER TABLE public.store_service_slots ENABLE ROW LEVEL SECURITY;
CREATE POLICY managed_slots_read ON public.store_service_slots FOR SELECT TO authenticated USING(public.manages_store(store_id));
CREATE POLICY managed_slots_insert ON public.store_service_slots FOR INSERT TO authenticated WITH CHECK(public.manages_store(store_id) AND public.is_service_store(store_id));
CREATE POLICY managed_slots_update ON public.store_service_slots FOR UPDATE TO authenticated USING(public.manages_store(store_id)) WITH CHECK(public.manages_store(store_id));
CREATE POLICY managed_slots_delete ON public.store_service_slots FOR DELETE TO authenticated USING(public.manages_store(store_id));
CREATE TABLE public.store_appointments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),store_id uuid NOT NULL REFERENCES public.stores(id),slot_id uuid NOT NULL, professional_id uuid NOT NULL,customer_name text NOT NULL,customer_phone text NOT NULL,professional_name text NOT NULL,specialty text NOT NULL,price integer NOT NULL,starts_at timestamptz NOT NULL,ends_at timestamptz NOT NULL,status text NOT NULL DEFAULT 'reservada' CHECK(status IN ('reservada','confirmada','completada','cancelada')),created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(store_id,slot_id) REFERENCES public.store_service_slots(store_id,id),FOREIGN KEY(store_id,professional_id) REFERENCES public.store_professionals(store_id,id)
);
CREATE UNIQUE INDEX store_appointments_active_slot_idx ON public.store_appointments(slot_id) WHERE status<>'cancelada';
CREATE INDEX store_appointments_store_idx ON public.store_appointments(store_id,starts_at);
CREATE INDEX store_appointments_prof_idx ON public.store_appointments(professional_id);
GRANT SELECT ON public.store_appointments TO authenticated;
GRANT ALL ON public.store_appointments TO service_role;
ALTER TABLE public.store_appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY managed_appointment_read ON public.store_appointments FOR SELECT TO authenticated USING(public.manages_store(store_id));
CREATE FUNCTION public.validate_service_content() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF TG_TABLE_NAME='store_professionals' THEN
  IF length(trim(NEW.name)) NOT BETWEEN 1 AND 120 OR length(NEW.specialty)>120 OR length(NEW.bio)>2000 OR jsonb_typeof(NEW.samples)<>'array' OR jsonb_array_length(NEW.samples)>6 THEN RAISE EXCEPTION 'Perfil inválido'; END IF;
  IF (NEW.photo<>'' AND split_part(NEW.photo,'/',1)<>NEW.store_id::text) OR EXISTS(SELECT 1 FROM jsonb_array_elements_text(NEW.samples) s WHERE split_part(s,'/',1)<>NEW.store_id::text) THEN RAISE EXCEPTION 'Foto inválida'; END IF;
 ELSE
  IF NEW.ends_at<=NEW.starts_at OR NEW.starts_at<=now() OR NEW.ends_at>NEW.starts_at+interval '8 hours' THEN RAISE EXCEPTION 'Horario inválido'; END IF;
  PERFORM 1 FROM public.store_professionals WHERE id=NEW.professional_id AND store_id=NEW.store_id FOR UPDATE;
  IF EXISTS(SELECT 1 FROM public.store_service_slots s WHERE s.professional_id=NEW.professional_id AND s.id<>NEW.id AND s.enabled AND NEW.enabled AND s.starts_at<NEW.ends_at AND s.ends_at>NEW.starts_at) THEN RAISE EXCEPTION 'El profesional ya tiene un horario en ese intervalo'; END IF;
  IF TG_OP='UPDATE' AND EXISTS(SELECT 1 FROM public.store_appointments WHERE slot_id=OLD.id AND status<>'cancelada') THEN RAISE EXCEPTION 'El horario tiene una reserva'; END IF;
 END IF; RETURN NEW;
END $$;
CREATE TRIGGER validate_professional BEFORE INSERT OR UPDATE ON public.store_professionals FOR EACH ROW EXECUTE FUNCTION public.validate_service_content();
CREATE TRIGGER validate_service_slot BEFORE INSERT OR UPDATE ON public.store_service_slots FOR EACH ROW EXECUTE FUNCTION public.validate_service_content();
CREATE FUNCTION public.get_service_availability(target uuid) RETURNS TABLE(id uuid,professional_id uuid,starts_at timestamptz,ends_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT s.id,s.professional_id,s.starts_at,s.ends_at FROM public.store_service_slots s JOIN public.store_professionals p ON p.id=s.professional_id AND p.store_id=s.store_id WHERE s.store_id=target AND public.is_service_store(target) AND p.active AND s.enabled AND s.starts_at>now() AND NOT EXISTS(SELECT 1 FROM public.store_appointments a WHERE a.slot_id=s.id AND a.status<>'cancelada') ORDER BY s.starts_at LIMIT 1000
$$;
REVOKE ALL ON FUNCTION public.get_service_availability(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_service_availability(uuid) TO anon,authenticated,service_role;
CREATE FUNCTION public.reserve_service_slot(target uuid,selected_slot uuid,buyer_name text,buyer_phone text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s public.store_service_slots; p public.store_professionals; a public.store_appointments; phone text;
BEGIN
 IF buyer_name IS NULL OR length(trim(buyer_name)) NOT BETWEEN 1 AND 120 OR buyer_phone IS NULL OR buyer_phone !~ '^[0-9]{8,15}$' THEN RAISE EXCEPTION 'Revisa nombre y WhatsApp'; END IF;
 SELECT * INTO s FROM public.store_service_slots WHERE id=selected_slot AND store_id=target FOR UPDATE;
 IF NOT FOUND OR NOT s.enabled OR s.starts_at<=now() OR NOT public.is_service_store(target) THEN RAISE EXCEPTION 'Horario no disponible'; END IF;
 SELECT * INTO p FROM public.store_professionals WHERE id=s.professional_id AND store_id=target;
 IF NOT p.active OR EXISTS(SELECT 1 FROM public.store_appointments WHERE slot_id=s.id AND status<>'cancelada') THEN RAISE EXCEPTION 'Horario no disponible'; END IF;
 INSERT INTO public.store_appointments(store_id,slot_id,professional_id,customer_name,customer_phone,professional_name,specialty,price,starts_at,ends_at) VALUES(target,s.id,p.id,trim(buyer_name),buyer_phone,p.name,p.specialty,p.price,s.starts_at,s.ends_at) RETURNING * INTO a;
 SELECT whatsapp INTO phone FROM public.stores WHERE id=target;
 RETURN jsonb_build_object('id',a.id,'professional_name',p.name,'specialty',p.specialty,'starts_at',s.starts_at,'price',p.price,'whatsapp',phone);
END $$;
REVOKE ALL ON FUNCTION public.reserve_service_slot(uuid,uuid,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reserve_service_slot(uuid,uuid,text,text) TO anon,authenticated,service_role;
CREATE FUNCTION public.set_service_appointment_status(target uuid,appointment_id uuid,new_status text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a public.store_appointments;
BEGIN
 IF NOT public.manages_store(target) THEN RAISE EXCEPTION 'Acceso restringido'; END IF;
 SELECT * INTO a FROM public.store_appointments WHERE id=appointment_id AND store_id=target FOR UPDATE;
 IF NOT FOUND OR NOT ((a.status='reservada' AND new_status IN ('confirmada','cancelada')) OR (a.status='confirmada' AND new_status IN ('completada','cancelada'))) THEN RAISE EXCEPTION 'Cambio no permitido'; END IF;
 UPDATE public.store_appointments SET status=new_status WHERE id=a.id;
END $$;
REVOKE ALL ON FUNCTION public.set_service_appointment_status(uuid,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_service_appointment_status(uuid,uuid,text) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.store_asset_read(path text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.stores WHERE logo_path=path OR design->>'heroImage'=path) OR EXISTS(SELECT 1 FROM public.store_products WHERE (image=path OR images ? path) AND (NOT deleted AND stock>0 OR public.manages_store(store_id))) OR EXISTS(SELECT 1 FROM public.store_professionals WHERE (photo=path OR samples ? path) AND ((active AND public.is_service_store(store_id)) OR public.manages_store(store_id))) $$;