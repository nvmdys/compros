-- Migration to create Guided Aqiqah Service Schema

-- 1. Create Aqiqah Packages
CREATE TABLE IF NOT EXISTS aqiqah_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  base_price numeric NOT NULL DEFAULT 0,
  box_count integer NOT NULL DEFAULT 50,
  description text DEFAULT '',
  badge text DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Create Varian Hewan
CREATE TABLE IF NOT EXISTS aqiqah_animal_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES aqiqah_packages(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('betina', 'jantan')),
  price numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT uq_package_type UNIQUE (package_id, type)
);

-- 3. Create Jenis Masakan
CREATE TABLE IF NOT EXISTS cooking_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price_adjustment numeric NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. Create Menu Bawaan Paket
CREATE TABLE IF NOT EXISTS package_menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES aqiqah_packages(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 5. Create Menu Tambahan / Add-ons
CREATE TABLE IF NOT EXISTS add_ons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price numeric NOT NULL DEFAULT 0,
  unit text NOT NULL DEFAULT 'per_box' CHECK (unit IN ('per_box', 'flat')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 6. Create Pengaturan Khusus Aqiqah
CREATE TABLE IF NOT EXISTS aqiqah_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  male_multiplier_note text DEFAULT '',
  info_note text DEFAULT '',
  minimum_order_days integer NOT NULL DEFAULT 2,
  available_delivery_time text[] DEFAULT ARRAY[]::text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE aqiqah_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE aqiqah_animal_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE cooking_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE package_menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE add_ons ENABLE ROW LEVEL SECURITY;
ALTER TABLE aqiqah_settings ENABLE ROW LEVEL SECURITY;

-- 7. RLS Select Policies (Accessible to both Authenticated and Anon)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can view active aqiqah_packages') THEN
    CREATE POLICY "Anyone can view active aqiqah_packages" ON aqiqah_packages FOR SELECT TO authenticated, anon USING (is_active = true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can view aqiqah_animal_variants') THEN
    CREATE POLICY "Anyone can view aqiqah_animal_variants" ON aqiqah_animal_variants FOR SELECT TO authenticated, anon USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can view active cooking_types') THEN
    CREATE POLICY "Anyone can view active cooking_types" ON cooking_types FOR SELECT TO authenticated, anon USING (is_active = true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can view package_menu_items') THEN
    CREATE POLICY "Anyone can view package_menu_items" ON package_menu_items FOR SELECT TO authenticated, anon USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can view active add_ons') THEN
    CREATE POLICY "Anyone can view active add_ons" ON add_ons FOR SELECT TO authenticated, anon USING (is_active = true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can view aqiqah_settings') THEN
    CREATE POLICY "Anyone can view aqiqah_settings" ON aqiqah_settings FOR SELECT TO authenticated, anon USING (true);
  END IF;
END
$$;

-- 8. RLS Admin Policies (Only admin users can write/modify)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can do everything with aqiqah_packages') THEN
    CREATE POLICY "Admins can do everything with aqiqah_packages" ON aqiqah_packages TO authenticated USING (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    ) WITH CHECK (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can do everything with aqiqah_animal_variants') THEN
    CREATE POLICY "Admins can do everything with aqiqah_animal_variants" ON aqiqah_animal_variants TO authenticated USING (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    ) WITH CHECK (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can do everything with cooking_types') THEN
    CREATE POLICY "Admins can do everything with cooking_types" ON cooking_types TO authenticated USING (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    ) WITH CHECK (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can do everything with package_menu_items') THEN
    CREATE POLICY "Admins can do everything with package_menu_items" ON package_menu_items TO authenticated USING (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    ) WITH CHECK (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can do everything with add_ons') THEN
    CREATE POLICY "Admins can do everything with add_ons" ON add_ons TO authenticated USING (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    ) WITH CHECK (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can do everything with aqiqah_settings') THEN
    CREATE POLICY "Admins can do everything with aqiqah_settings" ON aqiqah_settings TO authenticated USING (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    ) WITH CHECK (
      (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    );
  END IF;
END
$$;

-- 9. Seed Initial Data
-- Insert Packages
INSERT INTO aqiqah_packages (id, name, base_price, box_count, description, badge, display_order)
VALUES
  ('a0a0a0a0-0000-0000-0000-000000000001', 'Hemat', 2400000, 50, 'Paket hemat dengan isi melimpah cocok untuk syukuran praktis.', 'Hemat', 1),
  ('a0a0a0a0-0000-0000-0000-000000000002', 'Spesial', 3400000, 75, 'Paket paling populer dengan rasa masakan kambing bakar yang lezat.', 'Paling Populer', 2),
  ('a0a0a0a0-0000-0000-0000-000000000003', 'Istimewa', 4400000, 100, 'Paket istimewa porsi besar untuk menjamu seluruh sanak keluarga.', 'Istimewa', 3)
ON CONFLICT (id) DO NOTHING;

-- Insert Animal Variants
INSERT INTO aqiqah_animal_variants (package_id, type, price)
VALUES
  ('a0a0a0a0-0000-0000-0000-000000000001', 'betina', 2400000),
  ('a0a0a0a0-0000-0000-0000-000000000001', 'jantan', 3000000),
  ('a0a0a0a0-0000-0000-0000-000000000002', 'betina', 3400000),
  ('a0a0a0a0-0000-0000-0000-000000000002', 'jantan', 4000000),
  ('a0a0a0a0-0000-0000-0000-000000000003', 'betina', 4400000),
  ('a0a0a0a0-0000-0000-0000-000000000003', 'jantan', 5000000)
ON CONFLICT (package_id, type) DO UPDATE SET price = EXCLUDED.price;

-- Insert Cooking Types
INSERT INTO cooking_types (id, name, price_adjustment, is_active)
VALUES
  ('c0c0c0c0-0000-0000-0000-000000000001', 'Nasi Biasa', 0, true),
  ('c0c0c0c0-0000-0000-0000-000000000002', 'Nasi Kebuli', 400000, true)
ON CONFLICT (id) DO NOTHING;

-- Insert Package Menu Items (Hemat)
INSERT INTO package_menu_items (package_id, name)
VALUES
  ('a0a0a0a0-0000-0000-0000-000000000001', 'Nasi Putih'),
  ('a0a0a0a0-0000-0000-0000-000000000001', 'Gulai / Sop'),
  ('a0a0a0a0-0000-0000-0000-000000000001', 'Semur / Sate'),
  ('a0a0a0a0-0000-0000-0000-000000000001', 'Tumisan'),
  ('a0a0a0a0-0000-0000-0000-000000000001', 'Kerupuk'),
  ('a0a0a0a0-0000-0000-0000-000000000001', 'Sendok & Tisu');

-- Insert Package Menu Items (Spesial)
INSERT INTO package_menu_items (package_id, name)
VALUES
  ('a0a0a0a0-0000-0000-0000-000000000002', 'Nasi Putih / Nasi Kebuli'),
  ('a0a0a0a0-0000-0000-0000-000000000002', 'Kambing Bakar Spesial'),
  ('a0a0a0a0-0000-0000-0000-000000000002', 'Rica-Rica Jeroan'),
  ('a0a0a0a0-0000-0000-0000-000000000002', 'Acar & Emping'),
  ('a0a0a0a0-0000-0000-0000-000000000002', 'Sendok & Tisu');

-- Insert Package Menu Items (Istimewa)
INSERT INTO package_menu_items (package_id, name)
VALUES
  ('a0a0a0a0-0000-0000-0000-000000000003', 'Nasi Kebuli / Nasi Biasa'),
  ('a0a0a0a0-0000-0000-0000-000000000003', 'Kambing Guling / Sate Premium'),
  ('a0a0a0a0-0000-0000-0000-000000000003', 'Gulai Kepala & Kaki Kambing'),
  ('a0a0a0a0-0000-0000-0000-000000000003', 'Tumis Buncis Jagung'),
  ('a0a0a0a0-0000-0000-0000-000000000003', 'Kerupuk Udang'),
  ('a0a0a0a0-0000-0000-0000-000000000003', 'Sendok, Garpu, & Tisu');

-- Insert Addons
INSERT INTO add_ons (name, price, unit)
VALUES
  ('Buah', 5000, 'per_box'),
  ('Pudding / Dessert Box', 5000, 'per_box'),
  ('Sambal Goreng Kentang', 7000, 'per_box'),
  ('Telur Balado', 7000, 'per_box'),
  ('Ayam Goreng / Balado / Kecap', 10000, 'per_box')
ON CONFLICT DO NOTHING;

-- Insert Settings
INSERT INTO aqiqah_settings (id, male_multiplier_note, info_note, minimum_order_days, available_delivery_time)
VALUES (
  'e0e0e0e0-0000-0000-0000-000000000001',
  'Untuk anak laki-laki, harga paket dikalikan 2',
  'Untuk anak laki-laki, harga paket dikalikan 2 (membutuhkan 2 ekor kambing/domba sesuai sunnah). Paket sudah termasuk dokumentasi penyembelihan, sertifikat dengan frame, souvenir domba, goodie bag, plastik satuan, dan kartu ucapan.',
  2,
  ARRAY['08:00', '10:00', '12:00', '14:00', '16:00', '18:00']
) ON CONFLICT (id) DO NOTHING;

-- 10. Deprecate Old Aqiqah Products (Mark them is_active = false)
UPDATE products
SET is_active = false
WHERE type = 'Aqiqah';
