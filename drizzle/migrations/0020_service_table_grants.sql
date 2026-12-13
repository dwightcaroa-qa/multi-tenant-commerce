REVOKE ALL ON public.store_professionals,public.store_service_slots,public.store_appointments FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.store_professionals TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.store_professionals,public.store_service_slots TO authenticated;
GRANT SELECT ON public.store_appointments TO authenticated;
GRANT ALL ON public.store_professionals,public.store_service_slots,public.store_appointments TO service_role;