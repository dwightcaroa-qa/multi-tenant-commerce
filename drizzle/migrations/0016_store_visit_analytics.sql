CREATE TABLE public.store_visit_sessions (
 store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
 session_token uuid NOT NULL,
 started_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (store_id, session_token)
);
GRANT ALL ON public.store_visit_sessions TO service_role;
ALTER TABLE public.store_visit_sessions ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.store_visit_daily (
 store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
 day date NOT NULL,
 visits bigint NOT NULL DEFAULT 0,
 PRIMARY KEY (store_id, day)
);
GRANT SELECT ON public.store_visit_daily TO authenticated;
GRANT ALL ON public.store_visit_daily TO service_role;
ALTER TABLE public.store_visit_daily ENABLE ROW LEVEL SECURITY;
CREATE POLICY managed_visit_read ON public.store_visit_daily FOR SELECT TO authenticated USING (public.manages_store(store_id));
CREATE OR REPLACE FUNCTION public.record_store_visit(store_slug text, visit_token uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE target uuid; inserted integer;
BEGIN
 IF visit_token IS NULL OR store_slug IS NULL OR length(store_slug) > 80 THEN RETURN; END IF;
 SELECT id INTO target FROM public.stores WHERE slug = store_slug;
 IF target IS NULL THEN RETURN; END IF;
 INSERT INTO public.store_visit_sessions(store_id, session_token) VALUES (target, visit_token) ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS inserted = ROW_COUNT;
 IF inserted = 1 THEN
  INSERT INTO public.store_visit_daily(store_id, day, visits)
  VALUES (target, (now() AT TIME ZONE 'America/Santiago')::date, 1)
  ON CONFLICT (store_id, day) DO UPDATE SET visits = public.store_visit_daily.visits + 1;
 END IF;
END $$;
REVOKE ALL ON FUNCTION public.record_store_visit(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_store_visit(text, uuid) TO anon, authenticated, service_role;
CREATE OR REPLACE FUNCTION public.get_store_visit_stats() RETURNS TABLE(store_id uuid, total bigint, today bigint, week bigint, month bigint, since date)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
 SELECT store_id, sum(visits)::bigint,
 coalesce(sum(visits) FILTER (WHERE day = (now() AT TIME ZONE 'America/Santiago')::date), 0)::bigint,
 coalesce(sum(visits) FILTER (WHERE day >= (now() AT TIME ZONE 'America/Santiago')::date - 6), 0)::bigint,
 coalesce(sum(visits) FILTER (WHERE day >= (now() AT TIME ZONE 'America/Santiago')::date - 29), 0)::bigint,
 min(day) FROM public.store_visit_daily GROUP BY store_id;
$$;
REVOKE ALL ON FUNCTION public.get_store_visit_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_store_visit_stats() TO authenticated, service_role;