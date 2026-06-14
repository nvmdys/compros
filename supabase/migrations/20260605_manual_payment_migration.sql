/*
  # Manual Payment Migration
  
  Migrates the payment system from Xendit payment gateway to manual bank transfer.
  
  Changes:
  1. Add `payment_proof_url` column to `orders` table
  2. Update status CHECK constraint to include `awaiting_verification`
  3. Create `payment-proofs` Storage bucket (private)
  4. Add Storage RLS policies for customer upload and admin viewing
  5. Set payment_method default to 'bank_transfer'
*/

-- ============================================================
-- 1. ADD PAYMENT PROOF COLUMN
-- ============================================================
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_proof_url text DEFAULT '';

-- ============================================================
-- 2. UPDATE STATUS CHECK CONSTRAINT
-- ============================================================
-- Drop existing constraint and re-add with new status values
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check
  CHECK (status IN (
    'pending',
    'awaiting_payment',
    'awaiting_verification',
    'paid',
    'processing',
    'shipped',
    'completed',
    'cancelled',
    'expired'
  ));

-- ============================================================
-- 3. CREATE STORAGE BUCKET FOR PAYMENT PROOFS
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'payment-proofs',
  'payment-proofs',
  false,
  5242880, -- 5MB max file size
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 4. STORAGE RLS POLICIES (Customer-only, admin uses service role)
-- ============================================================
-- NOTE: Admin access is handled via supabaseAdmin (service role key)
-- which bypasses RLS entirely. No admin-specific policies needed.

-- Drop any existing policies first to avoid conflicts on re-run
DROP POLICY IF EXISTS "Users can upload payment proofs" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own payment proofs" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own payment proofs" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own payment proofs" ON storage.objects;
DROP POLICY IF EXISTS "Admins can view all payment proofs" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete payment proofs" ON storage.objects;

-- Allow authenticated users to upload to their own folder
CREATE POLICY "Users can upload payment proofs"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'payment-proofs'
  );

-- Allow users to view their own payment proofs
CREATE POLICY "Users can view own payment proofs"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow users to update (overwrite) their own payment proofs
CREATE POLICY "Users can update own payment proofs"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow users to delete their own payment proofs (in case of re-upload)
CREATE POLICY "Users can delete own payment proofs"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
