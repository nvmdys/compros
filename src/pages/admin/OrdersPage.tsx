import { useEffect, useState, useCallback } from 'react';
import { supabaseAdmin as supabase } from '../../lib/supabase';
import { getPaymentProofUrl } from '../../lib/orders';
import { useAlertStack } from '../../components/admin/useAlertStack';
import { AlertContainer } from '../../components/admin/AlertContainer';
import { AnimatedScale } from '../../components/ui/AnimatedSection';
import {
  ShoppingBag, Clock, CheckCircle, XCircle, Search,
  ChevronDown, Eye, Truck, Package,
  X, MapPin, Phone, User, RefreshCw, Filter, Trash2,
  ShieldCheck, ImageIcon, ZoomIn, Ban, Landmark, AlertTriangle,
} from 'lucide-react';

/* ─── Types ─── */
interface OrderItem {
  id: string;
  product_name: string;
  product_code: string;
  category: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  payment_proof_url: string;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_notes: string;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
  user_id: string;
  order_items: OrderItem[];
}

const STATUS_OPTIONS = [
  { value: '', label: 'Semua Status' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'awaiting_payment', label: 'Menunggu Pembayaran' },
  { value: 'awaiting_verification', label: 'Menunggu Verifikasi' },
  { value: 'paid', label: 'Dibayar' },
  { value: 'processing', label: 'Diproses' },
  { value: 'shipped', label: 'Dikirim' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

const STATUS_LABELS: Record<string, string> = {
  pending: 'Menunggu',
  awaiting_payment: 'Menunggu Pembayaran',
  awaiting_verification: 'Menunggu Verifikasi',
  paid: 'Dibayar',
  processing: 'Diproses',
  shipped: 'Dikirim',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
  expired: 'Kedaluwarsa',
};

const PAYMENT_LABELS: Record<string, string> = {
  unpaid: 'Belum Dibayar',
  pending: 'Menunggu',
  paid: 'Lunas',
  expired: 'Kedaluwarsa',
  failed: 'Gagal',
  refunded: 'Dikembalikan',
};

function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    paid: 'bg-green-100 text-green-700',
    completed: 'bg-green-100 text-green-700',
    processing: 'bg-blue-100 text-blue-700',
    shipped: 'bg-blue-100 text-blue-700',
    pending: 'bg-yellow-100 text-yellow-700',
    awaiting_payment: 'bg-orange-100 text-orange-700',
    awaiting_verification: 'bg-violet-100 text-violet-700',
    cancelled: 'bg-red-100 text-red-700',
    expired: 'bg-gray-100 text-gray-600',
  };
  return map[status] || 'bg-gray-100 text-gray-600';
}

// Actions available for each status
function getNextActions(status: string): { value: string; label: string; icon: React.ElementType; color?: string }[] {
  switch (status) {
    case 'paid':
      return [
        { value: 'processing', label: 'Proses Pesanan', icon: Package },
      ];
    case 'processing':
      return [
        { value: 'shipped', label: 'Kirim Pesanan', icon: Truck },
      ];
    case 'shipped':
      return [
        { value: 'completed', label: 'Selesai', icon: CheckCircle },
      ];
    case 'pending':
    case 'awaiting_payment':
      return [
        { value: 'cancelled', label: 'Batalkan', icon: XCircle },
      ];
    default:
      return [];
  }
}

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);
  const { alerts, pushAlert, removeAlert } = useAlertStack();

  // Lightbox state for payment proof
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [proofImageUrl, setProofImageUrl] = useState<string | null>(null);
  const [loadingProof, setLoadingProof] = useState(false);

  // Stats
  const totalOrders = orders.length;
  const paidOrders = orders.filter(o => o.payment_status === 'paid').length;
  const pendingOrders = orders.filter(o => ['pending', 'awaiting_payment'].includes(o.status)).length;
  const verificationOrders = orders.filter(o => o.status === 'awaiting_verification').length;
  const totalRevenue = orders.filter(o => o.payment_status === 'paid').reduce((sum, o) => sum + o.total_amount, 0);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('orders')
      .select(`*, order_items (*)`)
      .order('created_at', { ascending: false });

    if (statusFilter) {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;
    if (error) {
      pushAlert({ type: 'error', title: 'Error', message: error.message });
    } else {
      setOrders((data || []) as Order[]);
    }
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // ─── Supabase Realtime Subscription ───
  useEffect(() => {
    const channel = supabase
      .channel('admin-orders-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          console.log('Realtime order change:', payload.eventType);
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders]);

  // Load proof image when selected order changes
  useEffect(() => {
    if (selectedOrder?.payment_proof_url) {
      setLoadingProof(true);
      getPaymentProofUrl(selectedOrder.payment_proof_url)
        .then(url => {
          setProofImageUrl(url);
          setLoadingProof(false);
        })
        .catch(() => setLoadingProof(false));
    } else {
      setProofImageUrl(null);
    }
  }, [selectedOrder?.payment_proof_url]);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    setUpdating(true);
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    setUpdating(false);

    if (error) {
      pushAlert({ type: 'error', title: 'Gagal', message: error.message });
      return;
    }

    pushAlert({ type: 'success', title: 'Berhasil', message: `Status pesanan diperbarui ke "${STATUS_LABELS[newStatus]}"` });
    fetchOrders();

    if (selectedOrder?.id === orderId) {
      setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  // Verify payment — set status to paid and payment_status to paid
  const verifyPayment = async (orderId: string) => {
    setUpdating(true);
    const { error } = await supabase
      .from('orders')
      .update({
        status: 'paid',
        payment_status: 'paid',
        paid_at: new Date().toISOString(),
      })
      .eq('id', orderId);

    setUpdating(false);

    if (error) {
      pushAlert({ type: 'error', title: 'Gagal', message: error.message });
      return;
    }

    pushAlert({ type: 'success', title: 'Pembayaran Diverifikasi', message: 'Status pesanan berhasil diubah ke "Dibayar".' });
    fetchOrders();

    if (selectedOrder?.id === orderId) {
      setSelectedOrder(prev => prev ? { ...prev, status: 'paid', payment_status: 'paid', paid_at: new Date().toISOString() } : null);
    }
  };

  // Reject payment — reset status to awaiting_payment
  const rejectPayment = async (orderId: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menolak bukti pembayaran ini? Customer harus mengunggah ulang bukti transfer.')) return;

    setUpdating(true);
    const { error } = await supabase
      .from('orders')
      .update({
        status: 'awaiting_payment',
        payment_proof_url: '',
      })
      .eq('id', orderId);

    setUpdating(false);

    if (error) {
      pushAlert({ type: 'error', title: 'Gagal', message: error.message });
      return;
    }

    pushAlert({ type: 'success', title: 'Pembayaran Ditolak', message: 'Customer perlu mengunggah ulang bukti transfer.' });
    fetchOrders();

    if (selectedOrder?.id === orderId) {
      setSelectedOrder(prev => prev ? { ...prev, status: 'awaiting_payment', payment_proof_url: '' } : null);
      setProofImageUrl(null);
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus pesanan ini? Data yang dihapus tidak dapat dikembalikan.')) return;
    
    setUpdating(true);
    const { data, error } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderId)
      .select();

    setUpdating(false);

    if (error) {
      pushAlert({ type: 'error', title: 'Gagal', message: error.message });
      return;
    }

    if (!data || data.length === 0) {
      pushAlert({ type: 'error', title: 'Gagal', message: 'Pesanan gagal dihapus karena izin database (RLS Policy). Silakan jalankan SQL untuk menambahkan izin hapus pesanan.' });
      return;
    }

    pushAlert({ type: 'success', title: 'Berhasil', message: 'Pesanan telah dihapus' });
    fetchOrders();
  };

  // Filter by search
  const filtered = orders.filter(o => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      o.order_number.toLowerCase().includes(q) ||
      o.shipping_name.toLowerCase().includes(q) ||
      o.shipping_phone.includes(q) ||
      o.shipping_city.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* ─── HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pesanan</h1>
        <button
          type="button"
          onClick={fetchOrders}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* ─── STATS ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total Pesanan', value: totalOrders, icon: ShoppingBag, color: 'bg-blue-50 text-blue-600' },
          { label: 'Menunggu', value: pendingOrders, icon: Clock, color: 'bg-orange-50 text-orange-600' },
          { label: 'Verifikasi', value: verificationOrders, icon: ShieldCheck, color: 'bg-violet-50 text-violet-600' },
          { label: 'Lunas', value: paidOrders, icon: CheckCircle, color: 'bg-green-50 text-green-600' },
          { label: 'Total Revenue', value: formatRupiah(totalRevenue), icon: Landmark, color: 'bg-rose-50 text-rose-600', isText: true },
        ].map((card, i) => (
          <AnimatedScale key={card.label} delay={i * 0.05}>
            <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <div className={`w-9 h-9 ${card.color} rounded-lg flex items-center justify-center`}>
                  <card.icon size={18} />
                </div>
              </div>
              <p className={`${('isText' in card) ? 'text-lg' : 'text-2xl'} font-bold text-gray-900`}>{card.value}</p>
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
            placeholder="Cari nomor pesanan, nama, phone, kota..."
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg border border-gray-200 focus:border-[#D32F2F] focus:ring-2 focus:ring-[#D32F2F]/10 outline-none transition-all"
          />
        </div>
        <div className="relative">
          <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none pl-9 pr-8 py-2.5 text-sm rounded-lg border border-gray-200 bg-white cursor-pointer focus:border-[#D32F2F] focus:ring-2 focus:ring-[#D32F2F]/10 outline-none"
          >
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* ─── TABLE ─── */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-[#D32F2F] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-500">Memuat pesanan...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBag size={32} className="text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Tidak ada pesanan ditemukan.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">No. Pesanan</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Pelanggan</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Pembayaran</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Total</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Tanggal</th>
                  <th className="text-center px-4 py-3 font-semibold text-gray-600">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(order => (
                  <tr key={order.id} className={`hover:bg-gray-50/50 transition-colors ${order.status === 'awaiting_verification' ? 'bg-violet-50/30' : ''}`}>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-gray-900">{order.order_number}</span>
                      <p className="text-xs text-gray-400 mt-0.5">{order.order_items?.length || 0} item</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{order.shipping_name || '-'}</p>
                      <p className="text-xs text-gray-400">{order.shipping_city || '-'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusBadge(order.status)}`}>
                        {STATUS_LABELS[order.status] || order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {PAYMENT_LABELS[order.payment_status] || order.payment_status}
                      </span>
                      {order.payment_proof_url && (
                        <span className="ml-1.5 inline-flex items-center gap-0.5 text-[10px] text-violet-600">
                          <ImageIcon size={10} /> Bukti
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-semibold text-gray-900">{formatRupiah(order.total_amount)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-gray-500 text-xs">{formatDate(order.created_at)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-[#D32F2F] hover:bg-red-50 transition-colors"
                          title="Lihat Detail"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteOrder(order.id)}
                          disabled={updating}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                          title="Hapus Pesanan"
                        >
                          <Trash2 size={16} />
                        </button>
                        {/* Quick verify badge for awaiting_verification */}
                        {order.status === 'awaiting_verification' && (
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="p-1.5 rounded-lg text-violet-500 hover:text-violet-700 hover:bg-violet-50 transition-colors animate-pulse"
                            title="Verifikasi Pembayaran"
                          >
                            <ShieldCheck size={16} />
                          </button>
                        )}
                        {getNextActions(order.status).map(action => (
                          <button
                            key={action.value}
                            type="button"
                            onClick={() => updateOrderStatus(order.id, action.value)}
                            disabled={updating}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-50"
                            title={action.label}
                          >
                            <action.icon size={16} />
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── ORDER DETAIL MODAL (REDESIGNED) ─── */}
      {selectedOrder && (
        <>
          <div className="fixed inset-0 z-50 bg-black/40" onClick={() => { setSelectedOrder(null); setProofImageUrl(null); }} />
          <div className="fixed inset-x-4 top-[3%] sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 z-50 w-auto sm:w-full sm:max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden max-h-[94vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{selectedOrder.order_number}</h2>
                <p className="text-xs text-gray-500">{formatDate(selectedOrder.created_at)}</p>
              </div>
              <button
                type="button"
                onClick={() => { setSelectedOrder(null); setProofImageUrl(null); }}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Status Badges */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusBadge(selectedOrder.status)}`}>
                  {STATUS_LABELS[selectedOrder.status]}
                </span>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                  selectedOrder.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {PAYMENT_LABELS[selectedOrder.payment_status]}
                </span>
                <span className="text-xs text-gray-500">
                  via Transfer Bank (BCA)
                </span>
              </div>

              {/* ─── VERIFICATION ACTIONS (for awaiting_verification) ─── */}
              {selectedOrder.status === 'awaiting_verification' && (
                <div className="bg-violet-50 border border-violet-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={18} className="text-violet-700" />
                    <h3 className="text-sm font-bold text-violet-900">Verifikasi Pembayaran</h3>
                  </div>
                  <p className="text-xs text-violet-700 leading-relaxed">
                    Customer telah mengunggah bukti transfer. Periksa gambar bukti pembayaran di bawah, lalu pilih tindakan:
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => verifyPayment(selectedOrder.id)}
                      disabled={updating}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 shadow-sm"
                    >
                      <CheckCircle size={16} /> Verifikasi & Terima
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectPayment(selectedOrder.id)}
                      disabled={updating}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold border-2 border-red-300 text-red-700 bg-white rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      <Ban size={16} /> Tolak Pembayaran
                    </button>
                  </div>
                </div>
              )}

              {/* ─── PAYMENT PROOF SECTION ─── */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <ImageIcon size={14} className="text-violet-600" /> Bukti Pembayaran
                </h3>
                {loadingProof ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="w-6 h-6 border-3 border-violet-300 border-t-violet-600 rounded-full animate-spin" />
                  </div>
                ) : proofImageUrl ? (
                  <div
                    className="relative rounded-lg overflow-hidden border border-gray-200 cursor-pointer group shadow-sm"
                    onClick={() => setLightboxUrl(proofImageUrl)}
                  >
                    <img
                      src={proofImageUrl}
                      alt="Bukti pembayaran"
                      className="w-full max-h-56 object-contain bg-white"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center transition-all">
                      <div className="opacity-0 group-hover:opacity-100 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow-lg transition-opacity">
                        <ZoomIn size={18} className="text-gray-700" />
                      </div>
                    </div>
                    <p className="absolute bottom-2 right-2 text-[10px] bg-black/60 text-white px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      Klik untuk perbesar
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
                    <AlertTriangle size={24} className="mb-2 text-gray-300" />
                    <p className="text-xs text-gray-400">Belum ada bukti pembayaran</p>
                  </div>
                )}
              </div>

              {/* Other Actions (lifecycle status changes) */}
              <div className="flex gap-2 flex-wrap w-full">
                {getNextActions(selectedOrder.status).map(action => (
                  <button
                    key={action.value}
                    type="button"
                    onClick={() => updateOrderStatus(selectedOrder.id, action.value)}
                    disabled={updating}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#D32F2F] text-white rounded-lg hover:bg-[#B71C1C] transition-colors disabled:opacity-50"
                  >
                    <action.icon size={14} /> {action.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    deleteOrder(selectedOrder.id);
                    setSelectedOrder(null);
                  }}
                  disabled={updating}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-[#D32F2F] text-[#D32F2F] bg-white rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  <Trash2 size={14} /> Hapus Pesanan
                </button>
              </div>

              {/* Customer info */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <MapPin size={14} /> Informasi Pengiriman
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-start gap-2">
                    <User size={13} className="text-gray-400 mt-0.5" />
                    <span className="text-gray-700">{selectedOrder.shipping_name || '-'}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone size={13} className="text-gray-400 mt-0.5" />
                    <span className="text-gray-700">{selectedOrder.shipping_phone || '-'}</span>
                  </div>
                  <div className="sm:col-span-2 flex items-start gap-2">
                    <MapPin size={13} className="text-gray-400 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{selectedOrder.shipping_address}, {selectedOrder.shipping_city}</span>
                  </div>
                  {selectedOrder.shipping_notes && (
                    <div className="sm:col-span-2 bg-white rounded-lg p-3 text-xs text-gray-500 border border-gray-100 max-h-40 overflow-y-auto">
                      <span className="font-medium">Catatan:</span>
                      <pre className="whitespace-pre-wrap font-sans mt-1 text-gray-600 leading-relaxed">{selectedOrder.shipping_notes}</pre>
                    </div>
                  )}
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Item Pesanan</h3>
                <div className="border border-gray-100 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-4 py-2 font-medium text-gray-500">Produk</th>
                        <th className="text-center px-4 py-2 font-medium text-gray-500">Qty</th>
                        <th className="text-right px-4 py-2 font-medium text-gray-500">Harga</th>
                        <th className="text-right px-4 py-2 font-medium text-gray-500">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {selectedOrder.order_items?.map(item => (
                        <tr key={item.id}>
                          <td className="px-4 py-2.5">
                            <p className="font-medium text-gray-800">{item.product_name}</p>
                            <p className="text-xs text-gray-400">{item.product_code} · {item.category}</p>
                          </td>
                          <td className="px-4 py-2.5 text-center text-gray-600">{item.quantity}</td>
                          <td className="px-4 py-2.5 text-right text-gray-600">{formatRupiah(item.unit_price)}</td>
                          <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{formatRupiah(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-gray-50">
                        <td colSpan={3} className="px-4 py-3 text-right font-semibold text-gray-600">Total</td>
                        <td className="px-4 py-3 text-right font-bold text-[#D32F2F] text-base">{formatRupiah(selectedOrder.total_amount)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Payment info */}
              {selectedOrder.paid_at && (
                <div className="text-xs text-gray-500 flex items-center gap-1.5">
                  <CheckCircle size={12} className="text-green-500" />
                  Dibayar: {formatDate(selectedOrder.paid_at)}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ─── LIGHTBOX MODAL FOR PAYMENT PROOF ─── */}
      {lightboxUrl && (
        <>
          <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm" onClick={() => setLightboxUrl(null)} />
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" onClick={() => setLightboxUrl(null)}>
            <div className="relative max-w-4xl max-h-[90vh] w-full" onClick={e => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-gray-100 transition-colors z-10"
              >
                <X size={18} className="text-gray-700" />
              </button>
              <img
                src={lightboxUrl}
                alt="Bukti pembayaran (diperbesar)"
                className="w-full max-h-[85vh] object-contain rounded-xl shadow-2xl bg-white"
              />
              <p className="text-center text-white/70 text-xs mt-3">Klik di luar gambar atau tombol × untuk menutup</p>
            </div>
          </div>
        </>
      )}

      <AlertContainer alerts={alerts} removeAlert={removeAlert} />
    </>
  );
}
