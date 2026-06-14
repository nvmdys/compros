/*
  # Security & Performance Fixes Migration
  
  ## Security Fixes (SEC-02):
  - Create a SECURITY DEFINER helper function `public.is_admin()`
    that safely checks auth.users without exposing the table to authenticated role
  - Fix all RLS policies to use `public.is_admin()` instead of direct subquery
  
  ## Performance Fixes (S3):
  - Add missing database indexes for frequently queried columns
  
  ## Input Validation (SEC-09):
  - Add CHECK constraints for field lengths
*/

-- ============================================================
-- PART 0: Helper Function (SECURITY DEFINER)
-- ============================================================
-- This function runs with the privileges of the function OWNER (postgres),
-- so it CAN read auth.users even when called by an authenticated user.

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND auth.users.raw_user_meta_data->>'role' = 'admin'
  );
$$;

-- Grant execute to authenticated role
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ============================================================
-- PART 1: Fix RLS Policies — Add Admin Role Check
-- ============================================================

-- ── services ──
DROP POLICY IF EXISTS "Admins can insert services" ON services;
CREATE POLICY "Admins can insert services"
  ON services FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update services" ON services;
CREATE POLICY "Admins can update services"
  ON services FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete services" ON services;
CREATE POLICY "Admins can delete services"
  ON services FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── blogs ──
DROP POLICY IF EXISTS "Admins can view all blogs" ON blogs;
CREATE POLICY "Admins can view all blogs"
  ON blogs FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert blogs" ON blogs;
CREATE POLICY "Admins can insert blogs"
  ON blogs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update blogs" ON blogs;
CREATE POLICY "Admins can update blogs"
  ON blogs FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete blogs" ON blogs;
CREATE POLICY "Admins can delete blogs"
  ON blogs FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── faqs ──
DROP POLICY IF EXISTS "Admins can insert FAQs" ON faqs;
CREATE POLICY "Admins can insert FAQs"
  ON faqs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update FAQs" ON faqs;
CREATE POLICY "Admins can update FAQs"
  ON faqs FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete FAQs" ON faqs;
CREATE POLICY "Admins can delete FAQs"
  ON faqs FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── testimonials ──
DROP POLICY IF EXISTS "Admins can insert testimonials" ON testimonials;
CREATE POLICY "Admins can insert testimonials"
  ON testimonials FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update testimonials" ON testimonials;
CREATE POLICY "Admins can update testimonials"
  ON testimonials FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete testimonials" ON testimonials;
CREATE POLICY "Admins can delete testimonials"
  ON testimonials FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── gallery_images ──
DROP POLICY IF EXISTS "Admins can insert gallery images" ON gallery_images;
CREATE POLICY "Admins can insert gallery images"
  ON gallery_images FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update gallery images" ON gallery_images;
CREATE POLICY "Admins can update gallery images"
  ON gallery_images FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete gallery images" ON gallery_images;
CREATE POLICY "Admins can delete gallery images"
  ON gallery_images FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── contact_messages ──
DROP POLICY IF EXISTS "Admins can view contact messages" ON contact_messages;
CREATE POLICY "Admins can view contact messages"
  ON contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update contact messages" ON contact_messages;
CREATE POLICY "Admins can update contact messages"
  ON contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete contact messages" ON contact_messages;
CREATE POLICY "Admins can delete contact messages"
  ON contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── products ──
DROP POLICY IF EXISTS "Admins can insert products" ON products;
CREATE POLICY "Admins can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update products" ON products;
CREATE POLICY "Admins can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON products;
CREATE POLICY "Admins can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── Fix e-commerce schema policies (from 20260517150000) ──
-- These policies directly query auth.users and cause "permission denied for table users"

-- user_profiles: admin view
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- orders: admin view + update (from e-commerce schema — different name from admin_rls migration)
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update all orders" ON orders;
CREATE POLICY "Admins can update all orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (true);

-- order_items: admin view (from e-commerce schema)
DROP POLICY IF EXISTS "Admins can view all order items" ON order_items;
CREATE POLICY "Admins can view all order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- ── Fix admin_rls_policies (from 20260517220000) ──
-- These also used `TO authenticated USING (true)` without role check

DROP POLICY IF EXISTS "Admin can read all orders" ON orders;
CREATE POLICY "Admin can read all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id OR public.is_admin()
  );

DROP POLICY IF EXISTS "Admin can update all orders" ON orders;
CREATE POLICY "Admin can update all orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin can read all order items" ON order_items;
CREATE POLICY "Admin can read all order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Admin can view all products" ON products;
CREATE POLICY "Admin can view all products"
  ON products FOR SELECT
  TO authenticated
  USING (
    is_active = true OR public.is_admin()
  );


-- ============================================================
-- PART 2: Performance Indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_products_type ON products(type);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_type_active ON products(type, is_active);
CREATE INDEX IF NOT EXISTS idx_blogs_published ON blogs(published);
CREATE INDEX IF NOT EXISTS idx_contact_messages_is_read ON contact_messages(is_read);


-- ============================================================
-- PART 3: Input Validation Constraints (SEC-09)
-- ============================================================

ALTER TABLE contact_messages DROP CONSTRAINT IF EXISTS msg_length;
ALTER TABLE contact_messages ADD CONSTRAINT msg_length CHECK (length(message) <= 2000);

ALTER TABLE contact_messages DROP CONSTRAINT IF EXISTS name_length;
ALTER TABLE contact_messages ADD CONSTRAINT name_length CHECK (length(name) <= 100);

ALTER TABLE contact_messages DROP CONSTRAINT IF EXISTS email_length;
ALTER TABLE contact_messages ADD CONSTRAINT email_length CHECK (length(email) <= 255);

ALTER TABLE contact_messages DROP CONSTRAINT IF EXISTS phone_length;
ALTER TABLE contact_messages ADD CONSTRAINT phone_length CHECK (length(phone) <= 20);

ALTER TABLE chat_messages DROP CONSTRAINT IF EXISTS chat_msg_length;
ALTER TABLE chat_messages ADD CONSTRAINT chat_msg_length CHECK (length(message) <= 2000);
