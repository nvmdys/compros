/**
 * Utilitas Format — fungsi format data terpusat (DRY).
 * Dipakai di seluruh aplikasi agar tampilan harga & tanggal konsisten.
 */

/** Format angka ke Rupiah. Contoh: 2500000 → "Rp2.500.000" */
export function formatRupiah(jumlah: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(jumlah);
}

/** Format tanggal ISO ke Indonesia. Contoh: "2026-06-14" → "14 Juni 2026" */
export function formatTanggalIndonesia(tanggalISO: string): string {
  return new Date(tanggalISO).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
