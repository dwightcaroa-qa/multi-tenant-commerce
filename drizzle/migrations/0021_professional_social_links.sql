ALTER TABLE public.store_professionals
  ADD COLUMN instagram text NOT NULL DEFAULT '' CHECK (length(instagram) <= 200),
  ADD COLUMN tiktok text NOT NULL DEFAULT '' CHECK (length(tiktok) <= 200);