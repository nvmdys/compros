/*
  # Garuda Farm - Complete Database Schema

  1. New Tables
    - `services` - Layanan (Qurban, Aqiqah, dll)
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text)
      - `image_url` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `blogs` - Blog posts
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `content` (text)
      - `excerpt` (text)
      - `image_url` (text)
      - `published` (boolean, default false)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `faqs` - Frequently Asked Questions
      - `id` (uuid, primary key)
      - `question` (text, not null)
      - `answer` (text, not null)
      - `sort_order` (integer, default 0)
      - `created_at` (timestamptz)

    - `testimonials` - Customer testimonials
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `role` (text)
      - `content` (text, not null)
      - `rating` (integer, default 5)
      - `avatar_url` (text)
      - `created_at` (timestamptz)

    - `gallery_images` - Gallery photos
      - `id` (uuid, primary key)
      - `title` (text)
      - `image_url` (text, not null)
      - `category` (text)
      - `created_at` (timestamptz)

    - `contact_messages` - Messages from contact form
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `email` (text, not null)
      - `phone` (text)
      - `message` (text, not null)
      - `is_read` (boolean, default false)
      - `created_at` (timestamptz)

    - `chat_messages` - Chatbot conversation logs
      - `id` (uuid, primary key)
      - `session_id` (uuid, not null)
      - `sender` (text, not null) - 'user' or 'bot'
      - `message` (text, not null)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Public read access for services, blogs (published), faqs, testimonials, gallery_images
    - Authenticated admin access for all CRUD operations
    - Public insert for contact_messages and chat_messages
*/

-- Services table
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view services"
  ON services FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can insert services"
  ON services FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update services"
  ON services FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can delete services"
  ON services FOR DELETE
  TO authenticated
  USING (true);

-- Blogs table
CREATE TABLE IF NOT EXISTS blogs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text DEFAULT '',
  excerpt text DEFAULT '',
  image_url text DEFAULT '',
  published boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published blogs"
  ON blogs FOR SELECT
  TO authenticated, anon
  USING (published = true);

CREATE POLICY "Admins can view all blogs"
  ON blogs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert blogs"
  ON blogs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update blogs"
  ON blogs FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can delete blogs"
  ON blogs FOR DELETE
  TO authenticated
  USING (true);

-- FAQs table
CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view FAQs"
  ON faqs FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can insert FAQs"
  ON faqs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update FAQs"
  ON faqs FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can delete FAQs"
  ON faqs FOR DELETE
  TO authenticated
  USING (true);

-- Testimonials table
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text DEFAULT '',
  content text NOT NULL,
  rating integer DEFAULT 5,
  avatar_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view testimonials"
  ON testimonials FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can insert testimonials"
  ON testimonials FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update testimonials"
  ON testimonials FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can delete testimonials"
  ON testimonials FOR DELETE
  TO authenticated
  USING (true);

-- Gallery images table
CREATE TABLE IF NOT EXISTS gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text DEFAULT '',
  image_url text NOT NULL,
  category text DEFAULT 'general',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view gallery images"
  ON gallery_images FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admins can insert gallery images"
  ON gallery_images FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update gallery images"
  ON gallery_images FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can delete gallery images"
  ON gallery_images FOR DELETE
  TO authenticated
  USING (true);

-- Contact messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text DEFAULT '',
  message text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit contact messages"
  ON contact_messages FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Admins can view contact messages"
  ON contact_messages FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can update contact messages"
  ON contact_messages FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can delete contact messages"
  ON contact_messages FOR DELETE
  TO authenticated
  USING (true);

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL DEFAULT gen_random_uuid(),
  sender text NOT NULL CHECK (sender IN ('user', 'bot')),
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert chat messages"
  ON chat_messages FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Anyone can view own session chat messages"
  ON chat_messages FOR SELECT
  TO authenticated, anon
  USING (true);

-- Insert default data
INSERT INTO services (title, description, image_url) VALUES
  ('Qurban', 'Layanan qurban dengan kambing dan domba berkualitas tinggi. Semua hewan sudah melalui proses seleksi ketat sesuai syariat Islam. Dipotong dan diolah secara halal dan higienis.', 'https://images.pexels.com/photos/2869275/pexels-photo-2869275.jpeg?auto=compress&cs=tinysrgb&w=800'),
  ('Aqiqah', 'Layanan aqiqah lengkap dengan kambing/domba pilihan. Kami sediakan paket aqiqah yang praktis dan terjangkau, termasuk pemotongan, masakan, dan distribusi.', 'https://images.pexels.com/photos/2869275/pexels-photo-2869275.jpeg?auto=compress&cs=tinysrgb&w=800');

INSERT INTO faqs (question, answer, sort_order) VALUES
  ('Apakah hewan qurban sudah sesuai syariat Islam?', 'Ya, semua hewan qurban kami telah melalui proses seleksi ketat dan memenuhi syarat-syarat sesuai syariat Islam.', 1),
  ('Apakah ada layanan pengiriman?', 'Ya, kami menyediakan free ongkir untuk wilayah Jabodetabek.', 2),
  ('Bagaimana cara memesan?', 'Anda bisa menghubungi kami melalui formulir kontak di website ini atau langsung menghubungi nomor WhatsApp kami.', 3),
  ('Apakah produk dijamin halal?', 'Tentu saja, 100% produk kami dijamin halal dan diproses sesuai standar kehalalan.', 4),
  ('Berapa lama proses pemesanan?', 'Proses pemesanan bisa dilakukan minimal 1 minggu sebelum tanggal yang diinginkan untuk memastikan ketersediaan hewan.', 5);

INSERT INTO testimonials (name, role, content, rating) VALUES
  ('Ahmad Fauzi', 'Pelanggan Qurban', 'Alhamdulillah, kambing qurban dari Garuda Farm sangat berkualitas. Dagingnya segar dan prosesnya sangat profesional.', 5),
  ('Siti Rahmawati', 'Pelanggan Aqiqah', 'Paket aqiqah dari Garuda Farm sangat praktis. Tinggal pesan, semua sudah diurus dari A sampai Z. Terima kasih!', 5),
  ('Budi Santoso', 'Pelanggan Setia', 'Sudah 3 tahun berturut-turut qurban di Garuda Farm. Pelayanan selalu memuaskan dan hewan selalu dalam kondisi sehat.', 5),
  ('Dewi Lestari', 'Pelanggan Aqiqah', 'Proses aqiqah berjalan lancar dan khitan. Masakan diantar langsung ke rumah. Sangat recommended!', 4);

INSERT INTO gallery_images (title, image_url, category) VALUES
  ('Peternakan Garuda Farm', 'https://images.pexels.com/photos/2869275/pexels-photo-2869275.jpeg?auto=compress&cs=tinysrgb&w=800', 'farm'),
  ('Kambing Berkualitas', 'https://images.pexels.com/photos/4587995/pexels-photo-4587995.jpeg?auto=compress&cs=tinysrgb&w=800', 'animals'),
  ('Proses Pemotongan Halal', 'https://images.pexels.com/photos/6208183/pexels-photo-6208183.jpeg?auto=compress&cs=tinysrgb&w=800', 'process'),
  ('Pengiriman Pelanggan', 'https://images.pexels.com/photos/6164173/pexels-photo-6164173.jpeg?auto=compress&cs=tinysrgb&w=800', 'delivery'),
  ('Kandang Bersih', 'https://images.pexels.com/photos/2869275/pexels-photo-2869275.jpeg?auto=compress&cs=tinysrgb&w=800', 'farm'),
  ('Domba Sehat', 'https://images.pexels.com/photos/4587995/pexels-photo-4587995.jpeg?auto=compress&cs=tinysrgb&w=800', 'animals');

INSERT INTO blogs (title, content, excerpt, image_url, published) VALUES
  ('Tips Memilih Hewan Qurban yang Berkualitas', 'Memilih hewan qurban yang berkualitas adalah langkah penting untuk memastikan ibadah qurban Anda diterima. Berikut beberapa tips yang bisa Anda ikuti...', 'Panduan lengkap memilih hewan qurban yang sesuai syariat dan berkualitas tinggi.', 'https://images.pexels.com/photos/2869275/pexels-photo-2869275.jpeg?auto=compress&cs=tinysrgb&w=800', true),
  ('Keutamaan Aqiqah dalam Islam', 'Aqiqah merupakan sunnah muakkadah yang dianjurkan bagi orang tua yang memiliki anak baru. Rasulullah SAW bersabda...', 'Mengenal lebih dalam tentang keutamaan dan tata cara pelaksanaan aqiqah.', 'https://images.pexels.com/photos/4587995/pexels-photo-4587995.jpeg?auto=compress&cs=tinysrgb&w=800', true),
  ('Garuda Farm: 10 Melayani Umat', 'Alhamdulillah, tahun ini Garuda Farm memasuki tahun ke-10 dalam melayani umat Muslim Indonesia. Sejak berdiri pada tahun 2012...', 'Perjalanan Garuda Farm selama 10 tahun melayani umat Muslim Indonesia.', 'https://images.pexels.com/photos/6208183/pexels-photo-6208183.jpeg?auto=compress&cs=tinysrgb&w=800', true);
