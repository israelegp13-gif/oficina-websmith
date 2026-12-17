ALTER TABLE public.workshops ADD COLUMN IF NOT EXISTS site_theme jsonb;
COMMENT ON COLUMN public.workshops.site_theme IS 'Versioned visual theme configuration for the public workshop website. Null uses the WebSmith default theme.';
