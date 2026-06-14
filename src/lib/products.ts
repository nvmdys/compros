/**
 * Modul Data Produk — fetch produk dari Supabase dengan caching.
 * Mendukung filter tipe, kategori, search, dan pengurutan.
 */

import { supabase, queryCached, withTimeout } from './supabase';

/* ─── Tipe ─── */

export interface Product {
  id: string;
  code: string;
  name: string;
  category: 'Sapi' | 'Kambing' | 'Domba';
  type: 'Qurban' | 'Aqiqah';
  weight: number;
  price: number;
  description: string;
  image_url: string;
  stock: number;
  status: 'Tersedia' | 'Dipesan' | 'Terjual';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FetchProductsOptions {
  type?: 'Qurban' | 'Aqiqah';
  category?: string;
  search?: string;
  sortBy?: 'price-asc' | 'price-desc' | 'weight-asc' | 'weight-desc' | 'newest';
  limit?: number;
}

/* ─── Fungsi ─── */

/** Ambil daftar produk dengan filter & sorting opsional */
export async function fetchProducts(options: FetchProductsOptions = {}): Promise<Product[]> {
  const cacheKey = `products-${options.type ?? 'all'}-${options.category ?? 'all'}-${options.sortBy ?? 'default'}-${options.limit ?? 'none'}-${options.search ?? ''}`;

  return queryCached<Product>(cacheKey, () => {
    let query = supabase.from('products').select('*').eq('is_active', true);

    if (options.type) query = query.eq('type', options.type);
    if (options.category && options.category !== 'Semua') query = query.eq('category', options.category);

    // Sanitasi input search — hapus karakter khusus
    if (options.search) {
      const bersih = options.search.replace(/[%,.()[\]]/g, '');
      if (bersih) {
        query = query.or(`name.ilike.%${bersih}%,code.ilike.%${bersih}%,category.ilike.%${bersih}%`);
      }
    }

    switch (options.sortBy) {
      case 'price-asc': query = query.order('price', { ascending: true }); break;
      case 'price-desc': query = query.order('price', { ascending: false }); break;
      case 'weight-asc': query = query.order('weight', { ascending: true }); break;
      case 'weight-desc': query = query.order('weight', { ascending: false }); break;
      case 'newest': query = query.order('created_at', { ascending: false }); break;
      default: query = query.order('price', { ascending: true });
    }

    if (options.limit) query = query.limit(options.limit);
    return query;
  });
}

/** Ambil satu produk berdasarkan ID */
export async function fetchProductById(id: string): Promise<Product | null> {
  try {
    const { data, error } = await withTimeout(
      supabase.from('products').select('*').eq('id', id).single()
    );
    if (error || !data) return null;
    return data as Product;
  } catch (err) {
    console.error(`[Produk] Gagal fetch ID "${id}":`, err);
    return null;
  }
}

/** Ambil satu produk berdasarkan kode (contoh: "SP-001") */
export async function fetchProductByCode(code: string): Promise<Product | null> {
  try {
    const { data, error } = await withTimeout(
      supabase.from('products').select('*').eq('code', code).single()
    );
    if (error || !data) return null;
    return data as Product;
  } catch (err) {
    console.error(`[Produk] Gagal fetch kode "${code}":`, err);
    return null;
  }
}
