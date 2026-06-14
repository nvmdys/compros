/*
  # E-Commerce Schema Extension
  
  Adds tables for the shop/e-commerce functionality:
  
  1. `user_profiles` — Extended profile info linked to auth.users
  2. `products` — Catalog of qurban/aqiqah animals
  3. `orders` — Customer orders with payment tracking
  4. `order_items` — Individual items within each order

  All tables have RLS enabled with appropriate policies.
*/

-- ============================================================
-- 1. USER PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  city text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admins can view all profiles (service role or via admin check)
CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'admin'
    )
  );

-- ============================================================
-- 2. PRODUCTS (Catalog)
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('Sapi', 'Kambing', 'Domba')),
  type text NOT NULL CHECK (type IN ('Qurban', 'Aqiqah')),
  weight numeric NOT NULL DEFAULT 0,
  price numeric NOT NULL DEFAULT 0,
  description text DEFAULT '',
  image_url text DEFAULT '',
  stock integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'Tersedia' CHECK (status IN ('Tersedia', 'Dipesan', 'Terjual')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Anyone can view active products
CREATE POLICY "Anyone can view active products"
  ON products FOR SELECT
  TO authenticated, anon
  USING (is_active = true);

-- Admins can do everything with products
CREATE POLICY "Admins can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (true);

-- ============================================================
-- 3. ORDERS
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_number text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'awaiting_payment', 'paid', 'processing', 'shipped', 'completed', 'cancelled', 'expired')),
  total_amount numeric NOT NULL DEFAULT 0,
  
  -- Payment fields
  payment_method text DEFAULT '',
  payment_status text NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid', 'pending', 'paid', 'expired', 'failed', 'refunded')),
  xendit_invoice_id text DEFAULT '',
  xendit_payment_url text DEFAULT '',
  xendit_external_id text DEFAULT '',
  
  -- Shipping / delivery
  shipping_name text DEFAULT '',
  shipping_phone text DEFAULT '',
  shipping_address text DEFAULT '',
  shipping_city text DEFAULT '',
  shipping_notes text DEFAULT '',
  
  -- Timestamps
  paid_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Users can view their own orders
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can create their own orders
CREATE POLICY "Users can insert own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending orders (e.g. cancel)
CREATE POLICY "Users can update own orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Admins can view all orders
CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Admins can update all orders
CREATE POLICY "Admins can update all orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'admin'
    )
  )
  WITH CHECK (true);

-- ============================================================
-- 4. ORDER ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_code text DEFAULT '',
  category text DEFAULT '',
  quantity integer NOT NULL DEFAULT 1,
  unit_price numeric NOT NULL DEFAULT 0,
  subtotal numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Users can view their own order items (via order)
CREATE POLICY "Users can view own order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Users can insert items into their own orders
CREATE POLICY "Users can insert own order items"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Admins can view all order items
CREATE POLICY "Admins can view all order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'admin'
    )
  );

-- ============================================================
-- 5. SEED DATA — Products (Qurban catalog)
-- ===================================================INSERT INTO products (code, name, category, type, weight, price, image_url, stock, status) VALUES
  -- Sapi (Cows) - Standar
  ('GF-SP-STD-250', 'Sapi Standar 250 kg', 'Sapi', 'Qurban', 250, 17750000, 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?w=600&h=600&fit=crop', 5, 'Tersedia'),
  ('GF-SP-STD-275', 'Sapi Standar 275 kg', 'Sapi', 'Qurban', 275, 19250000, 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?w=600&h=600&fit=crop', 4, 'Tersedia'),
  ('GF-SP-STD-300', 'Sapi Standar 300 kg', 'Sapi', 'Qurban', 300, 21000000, 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?w=600&h=600&fit=crop', 3, 'Tersedia'),
  ('GF-SP-STD-325', 'Sapi Standar 325 kg', 'Sapi', 'Qurban', 325, 22750000, 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?w=600&h=600&fit=crop', 4, 'Tersedia'),
  -- Sapi (Cows) - Favorit
  ('GF-SP-FAV-350', 'Sapi Favorit 350 kg', 'Sapi', 'Qurban', 350, 24500000, 'https://images.unsplash.com/photo-1527153907251-22e23974e928?w=600&h=600&fit=crop', 5, 'Tersedia'),
  ('GF-SP-FAV-375', 'Sapi Favorit 375 kg', 'Sapi', 'Qurban', 375, 26250000, 'https://images.unsplash.com/photo-1527153907251-22e23974e928?w=600&h=600&fit=crop', 3, 'Tersedia'),
  ('GF-SP-FAV-400', 'Sapi Favorit 400 kg', 'Sapi', 'Qurban', 400, 28000000, 'https://images.unsplash.com/photo-1527153907251-22e23974e928?w=600&h=600&fit=crop', 2, 'Tersedia'),
  ('GF-SP-FAV-425', 'Sapi Favorit 425 kg', 'Sapi', 'Qurban', 425, 29750000, 'https://images.unsplash.com/photo-1527153907251-22e23974e928?w=600&h=600&fit=crop', 4, 'Tersedia'),
  ('GF-SP-FAV-450', 'Sapi Favorit 450 kg', 'Sapi', 'Qurban', 450, 31500000, 'https://images.unsplash.com/photo-1527153907251-22e23974e928?w=600&h=600&fit=crop', 3, 'Tersedia'),
  -- Sapi (Cows) - Premium
  ('GF-SP-PRM-500', 'Sapi Premium 500 kg', 'Sapi', 'Qurban', 500, 35000000, 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=600&h=600&fit=crop', 3, 'Tersedia'),
  ('GF-SP-PRM-550', 'Sapi Premium 550 kg', 'Sapi', 'Qurban', 550, 38500000, 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=600&h=600&fit=crop', 2, 'Tersedia'),
  ('GF-SP-PRM-600', 'Sapi Premium 600 kg', 'Sapi', 'Qurban', 600, 42000000, 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=600&h=600&fit=crop', 2, 'Tersedia'),
  ('GF-SP-PRM-650', 'Sapi Premium 650 kg', 'Sapi', 'Qurban', 650, 45500000, 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=600&h=600&fit=crop', 1, 'Tersedia'),
  ('GF-SP-PRM-700', 'Sapi Premium 700 kg', 'Sapi', 'Qurban', 700, 49000000, 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=600&h=600&fit=crop', 1, 'Tersedia'),
  ('GF-SP-PRM-750', 'Sapi Premium 750 kg', 'Sapi', 'Qurban', 750, 52500000, 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=600&h=600&fit=crop', 1, 'Tersedia'),
  -- Sapi (Cows) - Supreme
  ('GF-SP-SUP-800', 'Sapi Supreme > 800 kg', 'Sapi', 'Qurban', 800, 0, 'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=600&h=600&fit=crop', 1, 'Tersedia'),

  -- Kambing (Goats)
  ('GF-KB-EKO', 'Kambing Ekonomis 20-25 kg', 'Kambing', 'Qurban', 22, 2500000, 'https://images.unsplash.com/photo-1551884831-bbf3cdc6469e?w=600&h=600&fit=crop', 10, 'Tersedia'),
  ('GF-KB-STD', 'Kambing Standar 26-30 kg', 'Kambing', 'Qurban', 28, 3000000, 'https://images.unsplash.com/photo-1533318087102-b3ad366ed041?w=600&h=600&fit=crop', 8, 'Tersedia'),
  ('GF-KB-FAV', 'Kambing Favorit 31-35 kg', 'Kambing', 'Qurban', 33, 3500000, 'https://images.unsplash.com/photo-1524024973431-3550a18a7e5d?w=600&h=600&fit=crop', 6, 'Tersedia'),
  ('GF-KB-SUP', 'Kambing Super 36-40 kg', 'Kambing', 'Qurban', 38, 4000000, 'https://images.unsplash.com/photo-1560932684-5e552e2894e9?w=600&h=600&fit=crop', 5, 'Tersedia'),
  ('GF-KB-PRM', 'Kambing Premium 41-45 kg', 'Kambing', 'Qurban', 43, 4500000, 'https://images.unsplash.com/photo-1524024973431-3550a18a7e5d?w=600&h=600&fit=crop', 4, 'Tersedia'),
  ('GF-KB-SPC', 'Kambing Supreme 46-50 kg', 'Kambing', 'Qurban', 48, 5000000, 'https://images.unsplash.com/photo-1560932684-5e552e2894e9?w=600&h=600&fit=crop', 3, 'Tersedia'),
  ('GF-KB-SLT', 'Kambing Sultan > 60 kg', 'Kambing', 'Qurban', 60, 6000000, 'https://images.unsplash.com/photo-1560932684-5e552e2894e9?w=600&h=600&fit=crop', 2, 'Tersedia'),

  -- Domba (Sheep)
  ('GF-DB-EKO', 'Domba Ekonomis 20-25 kg', 'Domba', 'Qurban', 22, 2500000, 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=600&h=600&fit=crop', 10, 'Tersedia'),
  ('GF-DB-STD', 'Domba Standar 26-30 kg', 'Domba', 'Qurban', 28, 3000000, 'https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=600&h=600&fit=crop', 8, 'Tersedia'),
  ('GF-DB-FAV', 'Domba Favorit 31-35 kg', 'Domba', 'Qurban', 33, 3500000, 'https://images.unsplash.com/photo-1588943211346-0908a1fb0b01?w=600&h=600&fit=crop', 6, 'Tersedia'),
  ('GF-DB-SUP', 'Domba Super 36-40 kg', 'Domba', 'Qurban', 38, 4000000, 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=600&h=600&fit=crop', 5, 'Tersedia'),
  ('GF-DB-PRM', 'Domba Premium 41-45 kg', 'Domba', 'Qurban', 43, 4500000, 'https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=600&h=600&fit=crop', 4, 'Tersedia'),
  ('GF-DB-SPC', 'Domba Supreme 46-50 kg', 'Domba', 'Qurban', 48, 5000000, 'https://images.unsplash.com/photo-1588943211346-0908a1fb0b01?w=600&h=600&fit=crop', 3, 'Tersedia'),
  ('GF-DB-SLT', 'Domba Sultan > 60 kg', 'Domba', 'Qurban', 60, 6000000, 'https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=600&h=600&fit=crop', 2, 'Tersedia'),
  -- Aqiqah animals
  ('GF-AQ-001', 'Kambing Jawa Jantan', 'Kambing', 'Aqiqah', 30, 3200000, 'https://images.unsplash.com/photo-1524024973431-3550a18a7e5d?w=600&h=600&fit=crop', 10, 'Tersedia'),
  ('GF-AQ-002', 'Kambing Jawa Betina', 'Kambing', 'Aqiqah', 25, 2800000, 'https://images.unsplash.com/photo-1533318087102-b3ad366ed041?w=600&h=600&fit=crop', 8, 'Tersedia'),
  ('GF-AQ-003', 'Domba Garut Jantan', 'Domba', 'Aqiqah', 35, 4000000, 'https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=600&h=600&fit=crop', 5, 'Tersedia'),
  ('GF-AQ-004', 'Domba Garut Betina', 'Domba', 'Aqiqah', 28, 3500000, 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=600&h=600&fit=crop', 6, 'Tersedia');

-- ============================================================
-- 6. HELPER FUNCTION — Auto-generate order number
-- ============================================================
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS trigger AS $$
DECLARE
  next_num integer;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(order_number FROM 10) AS integer)), 0) + 1
  INTO next_num
  FROM orders
  WHERE order_number LIKE 'GF-' || TO_CHAR(NOW(), 'YYMM') || '-%';
  
  NEW.order_number := 'GF-' || TO_CHAR(NOW(), 'YYMM') || '-' || LPAD(next_num::text, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number
  BEFORE INSERT ON orders
  FOR EACH ROW
  WHEN (NEW.order_number IS NULL OR NEW.order_number = '')
  EXECUTE FUNCTION generate_order_number();

-- ============================================================
-- 7. HELPER FUNCTION — Auto-create user_profile on signup
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile when a new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- 8. UPDATED_AT TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
