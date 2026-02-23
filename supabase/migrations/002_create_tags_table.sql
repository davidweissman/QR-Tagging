-- Moderation status enum
CREATE TYPE moderation_status AS ENUM ('pending', 'approved', 'flagged', 'rejected');

-- Tags table: each uploaded image
CREATE TABLE tags (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wall_id           UUID NOT NULL REFERENCES walls(id) ON DELETE CASCADE,
  image_url         TEXT NOT NULL,
  moderation_status moderation_status DEFAULT 'pending',
  created_at        TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_tags_wall_id ON tags(wall_id);
CREATE INDEX idx_tags_created_at ON tags(created_at DESC);

-- RLS: anon can only read approved tags
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anon can read approved tags"
  ON tags FOR SELECT
  TO anon
  USING (moderation_status = 'approved');

-- Service role bypasses RLS for inserts
CREATE POLICY "Service role full access"
  ON tags FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
