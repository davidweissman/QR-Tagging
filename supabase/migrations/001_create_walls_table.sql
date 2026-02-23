-- Walls table: each physical QR location
CREATE TABLE walls (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT UNIQUE NOT NULL,
  secret_salt TEXT NOT NULL,
  location_desc TEXT,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- RLS: only service role can read secret_salt
ALTER TABLE walls ENABLE ROW LEVEL SECURITY;

-- Public can read non-secret columns via a view
CREATE VIEW public_walls AS
  SELECT id, slug, location_desc, is_active, created_at
  FROM walls
  WHERE is_active = true;

-- Grant anon read on the view only
GRANT SELECT ON public_walls TO anon;
