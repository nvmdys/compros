/*
  # Admin RLS Policies for Order Management
  
  Adds policies for admin users to manage orders and products.
  These supplement the base e-commerce schema policies.

  NOTE: These use DROP POLICY IF EXISTS + CREATE POLICY to be idempotent.
*/

-- ============================================================
-- Orders: Admin access (read + update all orders)
-- ============================================================

-- Allow any authenticated user to read all orders (for admin panel)
-- The base schema only allows users to read their own orders
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Admin can read all orders'
  ) THEN
    CREATE POLICY "Admin can read all orders"
      ON orders FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Admin can update all orders'
  ) THEN
    CREATE POLICY "Admin can update all orders"
      ON orders FOR UPDATE
      TO authenticated
      USING (true);
  END IF;
END $$;

-- ============================================================
-- Order Items: Admin access (read all)
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Admin can read all order items'
  ) THEN
    CREATE POLICY "Admin can read all order items"
      ON order_items FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END $$;

-- ============================================================
-- Products: Allow admin to view ALL products (including inactive)
-- The base schema only allows viewing active products
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Admin can view all products'
  ) THEN
    CREATE POLICY "Admin can view all products"
      ON products FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END $$;
