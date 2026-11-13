CREATE INDEX store_memberships_user_idx ON public.store_memberships(user_id,store_id);
CREATE INDEX store_admin_assignments_email_idx ON public.store_admin_assignments(email);
CREATE INDEX store_sales_store_date_idx ON public.store_sales(store_id,sold_at DESC);
CREATE INDEX store_products_image_idx ON public.store_products(image) WHERE image<>'';
CREATE INDEX stores_logo_idx ON public.stores(logo_path) WHERE logo_path<>'';