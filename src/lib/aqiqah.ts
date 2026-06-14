/**
 * Modul Data Aqiqah — fetch paket, varian, jenis nasi, dan add-on.
 * Setiap fungsi memiliki data fallback statis jika query gagal.
 */

import { supabase, withTimeout } from './supabase';

/* ─── Tipe ─── */

export interface AqiqahPackage {
  id: string;
  name: string;
  base_price: number;
  box_count: number;
  description: string;
  badge: string;
  is_active: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
  variants?: AqiqahAnimalVariant[];
  menu_items?: PackageMenuItem[];
}

export interface AqiqahAnimalVariant {
  id: string;
  package_id: string;
  type: 'betina' | 'jantan';
  price: number;
  created_at?: string;
  updated_at?: string;
}

export interface CookingType {
  id: string;
  name: string;               // "Nasi Biasa" / "Nasi Kebuli"
  price_adjustment: number;   // Selisih harga
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PackageMenuItem {
  id: string;
  package_id: string;
  name: string;
  description: string;
  created_at?: string;
  updated_at?: string;
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
  unit: 'per_box' | 'flat';
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AqiqahSettings {
  id: string;
  male_multiplier_note: string;
  info_note: string;
  minimum_order_days: number;
  available_delivery_time: string[];
  created_at?: string;
  updated_at?: string;
}

/* ─── Data Fallback (cadangan jika DB belum siap) ─── */

const paketFallback: AqiqahPackage[] = [
  {
    id: 'a0a0a0a0-0000-0000-0000-000000000001',
    name: 'Hemat',
    base_price: 2400000,
    box_count: 50,
    description: 'Paket hemat dengan isi melimpah cocok untuk syukuran praktis.',
    badge: 'Hemat',
    is_active: true,
    display_order: 1,
    variants: [
      { id: 'v1', package_id: 'a0a0a0a0-0000-0000-0000-000000000001', type: 'betina', price: 2400000 },
      { id: 'v2', package_id: 'a0a0a0a0-0000-0000-0000-000000000001', type: 'jantan', price: 3000000 },
    ],
    menu_items: [
      { id: 'm1', package_id: 'a0a0a0a0-0000-0000-0000-000000000001', name: 'Nasi Putih', description: '' },
      { id: 'm2', package_id: 'a0a0a0a0-0000-0000-0000-000000000001', name: 'Gulai / Sop', description: '' },
      { id: 'm3', package_id: 'a0a0a0a0-0000-0000-0000-000000000001', name: 'Semur / Sate', description: '' },
      { id: 'm4', package_id: 'a0a0a0a0-0000-0000-0000-000000000001', name: 'Tumisan', description: '' },
      { id: 'm5', package_id: 'a0a0a0a0-0000-0000-0000-000000000001', name: 'Kerupuk', description: '' },
      { id: 'm6', package_id: 'a0a0a0a0-0000-0000-0000-000000000001', name: 'Sendok & Tisu', description: '' },
    ],
  },
  {
    id: 'a0a0a0a0-0000-0000-0000-000000000002',
    name: 'Spesial',
    base_price: 3400000,
    box_count: 75,
    description: 'Paket paling populer dengan rasa masakan kambing bakar yang lezat.',
    badge: 'Paling Populer',
    is_active: true,
    display_order: 2,
    variants: [
      { id: 'v3', package_id: 'a0a0a0a0-0000-0000-0000-000000000002', type: 'betina', price: 3400000 },
      { id: 'v4', package_id: 'a0a0a0a0-0000-0000-0000-000000000002', type: 'jantan', price: 4000000 },
    ],
    menu_items: [
      { id: 'm7', package_id: 'a0a0a0a0-0000-0000-0000-000000000002', name: 'Nasi Putih / Nasi Kebuli', description: '' },
      { id: 'm8', package_id: 'a0a0a0a0-0000-0000-0000-000000000002', name: 'Kambing Bakar Spesial', description: '' },
      { id: 'm9', package_id: 'a0a0a0a0-0000-0000-0000-000000000002', name: 'Rica-Rica Jeroan', description: '' },
      { id: 'm10', package_id: 'a0a0a0a0-0000-0000-0000-000000000002', name: 'Acar & Emping', description: '' },
      { id: 'm11', package_id: 'a0a0a0a0-0000-0000-0000-000000000002', name: 'Sendok & Tisu', description: '' },
    ],
  },
  {
    id: 'a0a0a0a0-0000-0000-0000-000000000003',
    name: 'Istimewa',
    base_price: 4400000,
    box_count: 100,
    description: 'Paket istimewa porsi besar untuk menjamu seluruh sanak keluarga.',
    badge: 'Istimewa',
    is_active: true,
    display_order: 3,
    variants: [
      { id: 'v5', package_id: 'a0a0a0a0-0000-0000-0000-000000000003', type: 'betina', price: 4400000 },
      { id: 'v6', package_id: 'a0a0a0a0-0000-0000-0000-000000000003', type: 'jantan', price: 5000000 },
    ],
    menu_items: [
      { id: 'm12', package_id: 'a0a0a0a0-0000-0000-0000-000000000003', name: 'Nasi Kebuli / Nasi Biasa', description: '' },
      { id: 'm13', package_id: 'a0a0a0a0-0000-0000-0000-000000000003', name: 'Kambing Guling / Sate Premium', description: '' },
      { id: 'm14', package_id: 'a0a0a0a0-0000-0000-0000-000000000003', name: 'Gulai Kepala & Kaki Kambing', description: '' },
      { id: 'm15', package_id: 'a0a0a0a0-0000-0000-0000-000000000003', name: 'Tumis Buncis Jagung', description: '' },
      { id: 'm16', package_id: 'a0a0a0a0-0000-0000-0000-000000000003', name: 'Kerupuk Udang', description: '' },
      { id: 'm17', package_id: 'a0a0a0a0-0000-0000-0000-000000000003', name: 'Sendok, Garpu, & Tisu', description: '' },
    ],
  },
];

const jenisNasiFallback: CookingType[] = [
  { id: 'c0c0c0c0-0000-0000-0000-000000000001', name: 'Nasi Biasa', price_adjustment: 0, is_active: true },
  { id: 'c0c0c0c0-0000-0000-0000-000000000002', name: 'Nasi Kebuli', price_adjustment: 400000, is_active: true },
];

const addOnFallback: AddOn[] = [
  { id: 'ad1', name: 'Buah', price: 5000, unit: 'per_box', is_active: true },
  { id: 'ad2', name: 'Pudding / Dessert Box', price: 5000, unit: 'per_box', is_active: true },
  { id: 'ad3', name: 'Sambal Goreng Kentang', price: 7000, unit: 'per_box', is_active: true },
  { id: 'ad4', name: 'Telur Balado', price: 7000, unit: 'per_box', is_active: true },
  { id: 'ad5', name: 'Ayam Goreng / Balado / Kecap', price: 10000, unit: 'per_box', is_active: true },
];

const pengaturanFallback: AqiqahSettings = {
  id: 'e0e0e0e0-0000-0000-0000-000000000001',
  male_multiplier_note: 'Untuk anak laki-laki, harga paket dikalikan 2',
  info_note: 'Untuk anak laki-laki, harga paket dikalikan 2 (membutuhkan 2 ekor kambing/domba sesuai sunnah). Paket sudah termasuk dokumentasi penyembelihan, sertifikat dengan frame, souvenir domba, goodie bag, plastik satuan, dan kartu ucapan.',
  minimum_order_days: 2,
  available_delivery_time: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'],
};

/* ─── Fungsi Fetch (dengan fallback) ─── */

/** Ambil paket aqiqah + varian + menu. Fallback jika DB gagal. */
export async function fetchAqiqahPackages(): Promise<AqiqahPackage[]> {
  try {
    const { data: daftarPaket, error } = await withTimeout(
      supabase.from('aqiqah_packages').select('*').order('display_order', { ascending: true })
    );
    if (error || !daftarPaket?.length) return paketFallback;

    const { data: daftarVarian } = await supabase.from('aqiqah_animal_variants').select('*');
    const { data: daftarMenu } = await supabase.from('package_menu_items').select('*');

    return daftarPaket.map((paket) => ({
      ...paket,
      variants: (daftarVarian || []).filter((v) => v.package_id === paket.id),
      menu_items: (daftarMenu || []).filter((m) => m.package_id === paket.id),
    })) as AqiqahPackage[];
  } catch {
    return paketFallback;
  }
}

/** Ambil jenis nasi yang tersedia */
export async function fetchCookingTypes(): Promise<CookingType[]> {
  try {
    const { data, error } = await withTimeout(
      supabase.from('cooking_types').select('*').eq('is_active', true)
    );
    if (error || !data?.length) return jenisNasiFallback;
    return data as CookingType[];
  } catch {
    return jenisNasiFallback;
  }
}

/** Ambil daftar add-on */
export async function fetchAddOns(): Promise<AddOn[]> {
  try {
    const { data, error } = await withTimeout(
      supabase.from('add_ons').select('*').eq('is_active', true)
    );
    if (error || !data?.length) return addOnFallback;
    return data as AddOn[];
  } catch {
    return addOnFallback;
  }
}

/** Ambil pengaturan aqiqah */
export async function fetchAqiqahSettings(): Promise<AqiqahSettings> {
  try {
    const { data, error } = await withTimeout(
      supabase.from('aqiqah_settings').select('*').single()
    );
    if (error || !data) return pengaturanFallback;
    return data as AqiqahSettings;
  } catch {
    return pengaturanFallback;
  }
}
