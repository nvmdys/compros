-- Create the public-assets bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('public-assets', 'public-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Set up access controls for the public-assets bucket
-- Allow public access for reading images
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
TO public 
USING ( bucket_id = 'public-assets' );

-- Allow authenticated admins to insert/upload images
CREATE POLICY "Admin Upload Access" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK ( bucket_id = 'public-assets' );

-- Allow authenticated admins to update their uploaded images
CREATE POLICY "Admin Update Access" 
ON storage.objects FOR UPDATE 
TO authenticated 
USING ( bucket_id = 'public-assets' );

-- Allow authenticated admins to delete images
CREATE POLICY "Admin Delete Access" 
ON storage.objects FOR DELETE 
TO authenticated 
USING ( bucket_id = 'public-assets' );
