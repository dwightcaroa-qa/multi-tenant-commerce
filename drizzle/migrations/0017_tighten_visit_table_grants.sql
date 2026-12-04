REVOKE ALL ON public.store_visit_sessions FROM anon, authenticated;
REVOKE ALL ON public.store_visit_daily FROM anon, authenticated;
GRANT SELECT ON public.store_visit_daily TO authenticated;
GRANT ALL ON public.store_visit_sessions, public.store_visit_daily TO service_role;