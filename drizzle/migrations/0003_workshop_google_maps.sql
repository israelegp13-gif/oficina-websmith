ALTER TABLE public.workshops
  ADD COLUMN IF NOT EXISTS google_maps_url text,
  ADD COLUMN IF NOT EXISTS google_place_id text;

ALTER TABLE public.workshops
  ADD CONSTRAINT workshops_google_maps_url_length
    CHECK (google_maps_url IS NULL OR char_length(google_maps_url) <= 2048),
  ADD CONSTRAINT workshops_google_place_id_format
    CHECK (google_place_id IS NULL OR google_place_id ~ '^[A-Za-z0-9_-]{5,200}$');

COMMENT ON COLUMN public.workshops.google_maps_url IS 'Google Maps URL supplied by the workshop owner.';
COMMENT ON COLUMN public.workshops.google_place_id IS 'Google Maps Place ID. Place IDs are exempt from Google Places API caching restrictions.';
