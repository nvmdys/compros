/**
 * Modul Data Pesanan — CRUD pesanan pelanggan.
 * Alur: buat pesanan → upload bukti bayar → admin verifikasi.
 */

import { supabase, queryCached, withTimeout } from './supabase';

/* ─── Tipe ─── */

export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  status: 'pending' | 'awaiting_payment' | 'awaiting_verification' | 'paid' | 'processing' | 'shipped' | 'completed' | 'cancelled';
  total_amount: number;
  payment_method: string;
  payment_status: 'unpaid' | 'pending' | 'paid' | 'expired' | 'failed' | 'refunded';
  payment_proof_url: string;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_notes: string;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;    // Snapshot nama saat dipesan
  product_code: string;
  category: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  created_at: string;
}

export interface OrderWithItems extends Order {
  order_items: OrderItem[];
}

/* ─── Fetch ─── */

/** Ambil semua pesanan milik user yang login (RLS otomatis filter) */
export async function fetchUserOrders(): Promise<OrderWithItems[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  return queryCached<OrderWithItems>(`orders-${user.id}`, () =>
    supabase.from('orders').select('*, order_items (*)').order('created_at', { ascending: false })
  );
}

/** Ambil detail satu pesanan berdasarkan ID */
export async function fetchOrderById(orderId: string): Promise<OrderWithItems | null> {
  try {
    const { data, error } = await withTimeout(
      supabase.from('orders').select('*, order_items (*)').eq('id', orderId).single()
    );
    if (error || !data) return null;
    return data as OrderWithItems;
  } catch (err) {
    console.error(`[Pesanan] Gagal fetch "${orderId}":`, err);
    return null;
  }
}

/* ─── Buat Pesanan ─── */

export interface CreateOrderInput {
  items: {
    product_id: string | null;
    product_name: string;
    product_code: string;
    category: string;
    quantity: number;
    unit_price: number;
  }[];
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_notes?: string;
  total_amount_override?: number; // Untuk aqiqah yang punya kalkulasi khusus
}

/**
 * Buat pesanan baru:
 * 1. INSERT ke tabel `orders`
 * 2. INSERT detail item ke `order_items` (snapshot harga saat pesan)
 */
export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Pengguna belum login');

  const totalHarga = input.total_amount_override !== undefined
    ? input.total_amount_override
    : input.items.reduce((acc, item) => acc + item.unit_price * item.quantity, 0);

  // Generate nomor pesanan unik: GF-YYYYMMDD-XXXXX
  const now = new Date();
  const tanggal = now.toISOString().slice(0, 10).replace(/-/g, '');
  const acak = Math.random().toString(36).substring(2, 7).toUpperCase();
  const nomorPesanan = `GF-${tanggal}-${acak}`;

  // Buat record pesanan utama
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      order_number: nomorPesanan,
      status: 'awaiting_payment',
      total_amount: totalHarga,
      payment_method: 'bank_transfer',
      payment_status: 'unpaid',
      shipping_name: input.shipping_name,
      shipping_phone: input.shipping_phone,
      shipping_address: input.shipping_address,
      shipping_city: input.shipping_city,
      shipping_notes: input.shipping_notes || '',
    })
    .select()
    .single();

  if (orderError) {
    console.error('[createOrder] Gagal insert orders:', orderError);
    throw new Error(orderError.message || 'Gagal membuat pesanan');
  }

  // Buat record item-item pesanan
  const daftarItem = input.items.map((item) => ({
    order_id: order.id,
    product_id: item.product_id || null,
    product_name: item.product_name,
    product_code: item.product_code,
    category: item.category,
    quantity: item.quantity,
    unit_price: item.unit_price,
    subtotal: item.unit_price * item.quantity,
  }));

  const { error: itemsError } = await supabase.from('order_items').insert(daftarItem);
  if (itemsError) {
    console.error('[createOrder] Gagal insert order_items:', itemsError);
    throw new Error(itemsError.message || 'Gagal menyimpan item pesanan');
  }

  return order as Order;
}


/* ─── Upload Bukti Bayar ─── */

/** Upload bukti transfer → otomatis ubah status jadi 'awaiting_verification' */
export async function uploadPaymentProof(orderId: string, file: File): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Pengguna belum login');

  const ext = file.name.split('.').pop() || 'jpg';
  const namaFile = `${user.id}/${orderId}/bukti-transfer-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('payment-proofs')
    .upload(namaFile, file, { cacheControl: '3600', upsert: true });

  if (uploadError) throw new Error(`Gagal upload: ${uploadError.message}`);

  // Update status pesanan
  const { error: updateError } = await supabase
    .from('orders')
    .update({ payment_proof_url: namaFile, status: 'awaiting_verification' })
    .eq('id', orderId)
    .eq('user_id', user.id); // Hanya pemilik yang bisa update

  if (updateError) throw new Error(`Gagal update status: ${updateError.message}`);
  return namaFile;
}

/** Ambil signed URL bukti bayar (berlaku 1 jam) */
export async function getPaymentProofUrl(path: string): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage.from('payment-proofs').createSignedUrl(path, 3600);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

/* ─── Label Status (Bahasa Indonesia) ─── */

export const ORDER_STATUS_LABELS: Record<Order['status'], string> = {
  pending: 'Menunggu',
  awaiting_payment: 'Menunggu Pembayaran',
  awaiting_verification: 'Menunggu Verifikasi',
  paid: 'Dibayar',
  processing: 'Diproses',
  shipped: 'Dikirim',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

export const PAYMENT_STATUS_LABELS: Record<Order['payment_status'], string> = {
  unpaid: 'Belum Dibayar',
  pending: 'Menunggu',
  paid: 'Lunas',
  expired: 'Kedaluwarsa',
  failed: 'Gagal',
  refunded: 'Dikembalikan',
};
