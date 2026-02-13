-- Example storage policies (tight by default)
-- Create bucket in Supabase UI first (private).

-- Allow service role to read/write any object in the bucket
-- Supabase handles service role auth server-side. No public policies needed.

-- Optional: if using signed URLs, no additional policies required.

-- If you must allow anon read for a specific prefix:
-- CREATE POLICY "allow read queues" ON storage.objects
-- FOR SELECT TO anon
-- USING (bucket_id = 'YOUR_BUCKET' AND (name LIKE 'automation/queues/%'));
