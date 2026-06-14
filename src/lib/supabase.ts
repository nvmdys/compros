/**
 * Konfigurasi Supabase Client — Garuda Farm
 *
 * Dua client terpisah: `supabase` (pelanggan) dan `supabaseAdmin` (admin).
 * Pemisahan ini agar sesi login admin tidak menimpa sesi pelanggan.
 * Juga menyediakan utilitas caching (queryCached) dan timeout (withTimeout).
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY harus diatur di .env');
}

/** Client utama untuk halaman publik dan toko */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/** Client terpisah untuk admin — sesi disimpan di localStorage key berbeda */
export const supabaseAdmin = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { storageKey: 'sb-admin-auth-token' },
});

/* ─── Cache sisi-klien ─── */

// Cache sederhana berbasis Map agar navigasi antar halaman tidak fetch ulang
const penyimpananCache = new Map<string, { data: unknown; timestamp: number }>();
const DURASI_CACHE_MS = 3 * 60 * 1000; // 3 menit

/**
 * Eksekusi query Supabase dengan caching.
 * - Cache masih segar → pakai cache (tanpa network request)
 * - Cache kedaluwarsa → fetch ulang, simpan ke cache
 * - Fetch gagal & ada cache lama → pakai cache lama sebagai fallback
 */
export async function queryCached<T = unknown>(
  kunciCache: string,
  fungsiQuery: () => PromiseLike<{ data: unknown; error: unknown }>
): Promise<T[]> {
  const sekarang = Date.now();
  const dataTercache = penyimpananCache.get(kunciCache);

  // Pakai cache jika masih segar
  if (dataTercache && (sekarang - dataTercache.timestamp < DURASI_CACHE_MS)) {
    return dataTercache.data as T[];
  }

  // Timeout 10 detik agar tidak hang selamanya
  const promiseTimeout = new Promise<{ data: null; error: unknown }>((_, reject) =>
    setTimeout(() => reject(new Error('Query timeout 10 detik')), 10_000)
  );

  try {
    const { data, error } = await Promise.race([
      Promise.resolve(fungsiQuery()),
      promiseTimeout,
    ]);
    if (error) throw error;

    const hasil = data ?? [];
    penyimpananCache.set(kunciCache, { data: hasil, timestamp: sekarang });
    return hasil as T[];
  } catch (err) {
    console.error(`[Cache] Gagal query "${kunciCache}":`, err);
    // Fallback: pakai cache lama daripada error
    if (dataTercache) return dataTercache.data as T[];
    throw err;
  }
}

/** Bungkus query Supabase dengan timeout 10 detik */
export async function withTimeout<T>(
  promiseQuery: PromiseLike<{ data: T | null; error: unknown }>
): Promise<{ data: T | null; error: unknown }> {
  const promiseTimeout = new Promise<{ data: null; error: unknown }>((_, reject) =>
    setTimeout(() => reject(new Error('Query timeout 10 detik')), 10_000)
  );
  return Promise.race([Promise.resolve(promiseQuery), promiseTimeout]);
}
