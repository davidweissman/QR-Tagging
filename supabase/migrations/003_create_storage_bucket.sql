-- Create public bucket for tag images
INSERT INTO storage.buckets (id, name, public)
VALUES ('tag-images', 'tag-images', true);

-- Allow public read access to tag images
CREATE POLICY "Public read access for tag images"
  ON storage.objects FOR SELECT
  TO anon
  USING (bucket_id = 'tag-images');

-- Allow service role to upload
CREATE POLICY "Service role upload access"
  ON storage.objects FOR INSERT
  TO service_role
  WITH CHECK (bucket_id = 'tag-images');
