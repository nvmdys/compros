import { useEffect, useState } from 'react';
import { supabaseAdmin as supabase } from '../../lib/supabase';
import { useAlertStack } from '../../components/admin/useAlertStack';
import { AlertContainer } from '../../components/admin/AlertContainer';
import { DeleteConfirmModal } from '../../components/admin/DeleteConfirmModal';
import { AnimatedScale } from '../../components/ui/AnimatedSection';
import {
  Plus, Pencil, Trash2, Search, ChevronDown, Filter,
  RefreshCw, Package, Eye, EyeOff, X, Save, Loader2, Upload, ImageIcon,
} from 'lucide-react';

/* ─── Types ─── */
interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  type: string;
  weight: number;
  price: number;
  description: string;
  image_url: string;
  stock: number;
  status: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const QURBAN_CATEGORIES = ['Sapi', 'Kambing', 'Domba'];
const STATUS_OPTIONS = ['Tersedia', 'Habis', 'Dipesan'];

const emptyForm = {
  code: '', name: '', category: 'Sapi', type: 'Qurban', weight: 0, price: 0,
  description: '', image_url: '', stock: 1, status: 'Tersedia', is_active: true,
};

function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
}

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Form modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formLoading, setFormLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Delete
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { alerts, pushAlert, removeAlert } = useAlertStack();

  const fetchProducts = async () => {
    setLoading(true);
    let query = supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    query = query.eq('type', 'Qurban');
    if (categoryFilter) {
      query = query.eq('category', categoryFilter);
    }

    const { data, error } = await query;
    if (error) {
      pushAlert({ type: 'error', title: 'Error', message: error.message });
    } else {
      setProducts((data || []) as Product[]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, [categoryFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setImageFile(null);
    setImagePreview(null);
    setModalOpen(true);
  };

  // Open edit modal
  const openEdit = (product: Product) => {
    setEditing(product);
    
    setForm({
      code: product.code,
      name: product.name,
      category: product.category,
      type: 'Qurban',
      weight: product.weight,
      price: product.price,
      description: product.description || '',
      image_url: product.image_url || '',
      stock: product.stock,
      status: product.status,
      is_active: product.is_active,
    });
    setImageFile(null);
    setImagePreview(product.image_url || null);
    setModalOpen(true);
  };

  // Save (create or update)
  const handleSave = async () => {
    if (!form.code || !form.name || !form.price) {
      pushAlert({ type: 'error', title: 'Validasi', message: 'Kode, Nama, dan Harga wajib diisi.' });
      return;
    }

    setFormLoading(true);

    let finalImageUrl = form.image_url;

    // Handle image upload if a new file is selected
    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `qurban/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('public-assets')
        .upload(filePath, imageFile, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        setFormLoading(false);
        pushAlert({ type: 'error', title: 'Gagal Upload', message: `Gagal mengunggah gambar: ${uploadError.message}. Pastikan bucket 'public-assets' sudah dibuat dan public di Supabase.` });
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('public-assets')
        .getPublicUrl(filePath);

      finalImageUrl = publicUrl;
    }

    const payload = {
      code: form.code,
      name: form.name,
      category: form.category,
      type: 'Qurban',
      weight: Number(form.weight),
      price: Number(form.price),
      description: form.description,
      image_url: finalImageUrl,
      stock: Number(form.stock),
      status: form.status,
      is_active: form.is_active,
    };

    const { error } = editing
      ? await supabase.from('products').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editing.id)
      : await supabase.from('products').insert(payload);

    setFormLoading(false);

    if (error) {
      pushAlert({ type: 'error', title: 'Gagal', message: error.message });
      return;
    }

    setModalOpen(false);
    fetchProducts();
    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: editing ? 'Produk berhasil diperbarui' : 'Produk berhasil ditambahkan',
    });
  };

  // Delete
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    const { error } = await supabase.from('products').delete().eq('id', deleteTarget.id);
    setDeleteLoading(false);
    setDeleteOpen(false);

    if (error) {
      pushAlert({ type: 'error', title: 'Gagal', message: error.message });
      return;
    }

    setDeleteTarget(null);
    fetchProducts();
    pushAlert({ type: 'success', title: 'Berhasil', message: 'Produk berhasil dihapus' });
  };

  // Toggle active
  const toggleActive = async (product: Product) => {
    const { error } = await supabase
      .from('products')
      .update({ is_active: !product.is_active, updated_at: new Date().toISOString() })
      .eq('id', product.id);

    if (error) {
      pushAlert({ type: 'error', title: 'Gagal', message: error.message });
      return;
    }

    fetchProducts();
    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: `Produk ${product.is_active ? 'dinonaktifkan' : 'diaktifkan'}`,
    });
  };

  // Filter by search
  const filtered = products.filter(p => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.code.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const totalQurban = products.length;
  const totalActive = products.filter(p => p.is_active).length;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);

  return (
    <>
      {/* ─── HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Produk Katalog</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchProducts}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={14} />
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#D32F2F] rounded-lg hover:bg-[#B71C1C] transition-colors"
          >
            <Plus size={14} /> Tambah Produk
          </button>
        </div>
      </div>

      {/* ─── STATS ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Produk Qurban', value: totalQurban, color: 'bg-[#D32F2F]/5 text-[#D32F2F]' },
          { label: 'Aktif', value: totalActive, color: 'bg-blue-50 text-blue-600' },
          { label: 'Total Stok', value: totalStock, color: 'bg-orange-50 text-orange-600' },
        ].map((card, i) => (
          <AnimatedScale key={card.label} delay={i * 0.05}>
            <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow">
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
            </div>
          </AnimatedScale>
        ))}
      </div>

      {/* ─── FILTERS ─── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode, nama, kategori..."
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg border border-gray-200 focus:border-[#D32F2F] focus:ring-2 focus:ring-[#D32F2F]/10 outline-none transition-all"
          />
        </div>
        {/* Kategori Filter */}
        <div className="relative">
          <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="appearance-none pl-9 pr-8 py-2.5 text-sm rounded-lg border border-gray-200 bg-white cursor-pointer focus:border-[#D32F2F] focus:ring-2 focus:ring-[#D32F2F]/10 outline-none min-w-[150px]"
          >
            <option value="">Semua Kategori</option>
            {QURBAN_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* ─── TABLE ─── */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-[#D32F2F] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-500">Memuat produk...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={32} className="text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Tidak ada produk ditemukan.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Produk</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Kategori</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Berat</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Harga</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Stok</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(product => (
                  <tr
                    key={product.id}
                    className={`hover:bg-gray-50/50 transition-colors ${!product.is_active ? 'opacity-50' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-10 h-10 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 text-gray-400">
                            <Package size={16} />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-900">{product.name}</p>
                          <p className="text-xs text-gray-400">{product.code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-gray-900">{product.category}</span>
                        <div>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide border bg-[#D32F2F]/5 text-[#D32F2F] border-[#D32F2F]/10">
                            Qurban
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-700 font-medium">
                      {product.weight} kg
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatRupiah(product.price)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        product.status === 'Tersedia' ? 'bg-green-100 text-green-700' :
                        product.status === 'Habis' ? 'bg-red-100 text-red-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleActive(product)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                          title={product.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        >
                          {product.is_active ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setDeleteTarget(product); setDeleteOpen(true); }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Hapus"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── PRODUCT FORM MODAL ─── */}
      {modalOpen && (
        <>
          <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setModalOpen(false)} />
          <div className="fixed inset-x-4 top-[5%] sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 z-50 w-auto sm:w-full sm:max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                {editing ? `Edit Produk Qurban` : `Tambah Produk Qurban`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Kategori *</label>
                  <select
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-200 bg-white focus:border-[#D32F2F] outline-none"
                  >
                    {QURBAN_CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Kode Produk *</label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={e => setForm({ ...form, code: e.target.value })}
                    placeholder="GF-SAP-001"
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-200 focus:border-[#D32F2F] focus:ring-2 focus:ring-[#D32F2F]/10 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Produk *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="Sapi Brahman Super A"
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-200 focus:border-[#D32F2F] focus:ring-2 focus:ring-[#D32F2F]/10 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Berat (kg) *</label>
                    <input
                      type="number"
                      value={form.weight}
                      onChange={e => setForm({ ...form, weight: parseFloat(e.target.value) || 0 })}
                      placeholder="Contoh: 350"
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-200 focus:border-[#D32F2F] outline-none"
                    />
                  </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Harga (Rp) *</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={e => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                    placeholder="Contoh: 3200000"
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-200 focus:border-[#D32F2F] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Stok *</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={e => setForm({ ...form, stock: parseInt(e.target.value) || 0 })}
                    placeholder="Contoh: 5"
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-200 focus:border-[#D32F2F] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Gambar Produk</label>
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    <div className="relative w-20 h-20 rounded-lg border border-gray-200 overflow-hidden bg-gray-50 flex-shrink-0">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => { setImageFile(null); setImagePreview(''); setForm({ ...form, image_url: '' }); }}
                        className="absolute top-1 right-1 bg-white/80 rounded-full p-0.5 text-gray-700 hover:text-red-600"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-lg border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center flex-shrink-0 text-gray-400">
                      <ImageIcon size={24} />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setImageFile(file);
                          const reader = new FileReader();
                          reader.onload = (ev) => setImagePreview(ev.target?.result as string);
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#D32F2F]/10 file:text-[#D32F2F] hover:file:bg-[#D32F2F]/20 transition-colors"
                    />
                    <p className="text-[10px] text-gray-500 mt-1.5">Format didukung: JPG, PNG, WEBP. Maks 2MB.</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Deskripsi</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  placeholder="Deskripsi detail spesifikasi hewan..."
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-200 focus:border-[#D32F2F] outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                  <select
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-200 bg-white focus:border-[#D32F2F] outline-none"
                  >
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer mb-1">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={e => setForm({ ...form, is_active: e.target.checked })}
                      className="w-4 h-4 text-[#D32F2F] rounded border-gray-300 focus:ring-[#D32F2F]"
                    />
                    <span className="text-sm text-gray-700">Tampilkan di katalog</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={formLoading}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#D32F2F] rounded-lg hover:bg-[#B71C1C] transition-colors disabled:opacity-50"
              >
                {formLoading ? (
                  <><Loader2 size={14} className="animate-spin" /> Menyimpan...</>
                ) : (
                  <><Save size={14} /> {editing ? 'Perbarui' : 'Simpan'}</>
                )}
              </button>
            </div>
          </div>
        </>
      )}

      <DeleteConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Hapus Produk"
        message={`Apakah Anda yakin ingin menghapus produk "${deleteTarget?.name}" (${deleteTarget?.code})?`}
      />

      <AlertContainer alerts={alerts} removeAlert={removeAlert} />
    </>
  );
}
