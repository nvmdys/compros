import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User, Mail, Phone, MapPin, Edit2, LogOut, ShoppingBag, Clock,
  ChevronRight, Save, Loader2, CheckCircle, Award, Sparkles,
} from 'lucide-react';
import { useShopAuth } from '../../contexts/ShopAuthContext';
import { fetchUserOrders, ORDER_STATUS_LABELS, type OrderWithItems } from '../../lib/orders';

function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
}

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading, signOut, updateProfile } = useShopAuth();

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCity, setEditCity] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Orders
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/shop/login');
    }
  }, [authLoading, user, navigate]);

  // Load profile into edit fields
  useEffect(() => {
    if (profile) {
      setEditName(profile.full_name || '');
      setEditPhone(profile.phone || '');
      setEditAddress(profile.address || '');
      setEditCity(profile.city || '');
    } else if (user) {
      setEditName(user.user_metadata?.full_name || '');
      setEditPhone(user.user_metadata?.phone || '');
    }
  }, [profile, user]);

  // Fetch orders
  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    setOrdersLoading(true);
    try {
      const data = await fetchUserOrders();
      setOrders(data);
    } catch (err) {
      console.error('Failed to load orders:', err);
    }
    setOrdersLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      await updateProfile({
        full_name: editName,
        phone: editPhone,
        address: editAddress,
        city: editCity,
      });
      setSaveSuccess(true);
      setEditing(false);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
    setSaving(false);
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/shop');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Loading state
  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={32} className="text-accent animate-spin" />
      </div>
    );
  }

  const displayName = profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';
  const completedOrders = orders.filter((o) => o.status === 'completed').length;
  const activeOrders = orders.filter((o) => ['pending', 'awaiting_payment', 'paid', 'processing', 'shipped'].includes(o.status)).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* ─── PROFILE CARD ─── */}
        <div className="bg-white rounded-apple-lg border border-hairline-soft overflow-hidden mb-6">
          {/* Header banner */}
          <div className="h-32 sm:h-40 bg-gradient-to-r from-accent to-accent-hover relative">
            <div className="absolute inset-0 bg-black/10" />
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
          </div>

          {/* Profile info */}
          <div className="px-6 sm:px-8 pb-8 -mt-12 relative z-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 sm:gap-6">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-white border-4 border-white shadow-lg flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-accent/10 flex items-center justify-center">
                  <User size={36} className="text-accent" />
                </div>
              </div>

              <div className="flex-1 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-semibold text-ink">{displayName}</h1>
                    <p className="text-sm text-ink-muted48 mt-1 flex items-center gap-1.5">
                      <Mail size={13} /> {user.email}
                    </p>
                    {profile?.phone && (
                      <p className="text-sm text-ink-muted48 mt-0.5 flex items-center gap-1.5">
                        <Phone size={13} /> {profile.phone}
                      </p>
                    )}
                    {profile?.city && (
                      <p className="text-sm text-ink-muted48 mt-0.5 flex items-center gap-1.5">
                        <MapPin size={13} /> {profile.city}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(!editing)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-pill text-sm font-medium bg-canvas-parchment text-ink hover:bg-black/[0.06] transition-colors"
                    >
                      <Edit2 size={14} />
                      {editing ? 'Batal' : 'Edit Profil'}
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-pill text-sm font-medium text-accent hover:bg-accent/5 transition-colors"
                    >
                      <LogOut size={14} />
                      Keluar
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Save success toast */}
            {saveSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4 p-3 rounded-apple-sm bg-green-500/10 border border-green-500/20 text-green-600 text-sm flex items-center gap-2"
              >
                <CheckCircle size={16} />
                Profil berhasil diperbarui!
              </motion.div>
            )}

            {/* Edit form */}
            {editing && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 pt-6 border-t border-hairline-soft"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                  <div>
                    <label className="block text-sm font-medium text-ink mb-2">Nama Lengkap</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-apple-md bg-canvas-parchment border border-transparent text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ink mb-2">No. WhatsApp</label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full px-4 py-2.5 rounded-apple-md bg-canvas-parchment border border-transparent text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-ink mb-2">Alamat</label>
                    <input
                      type="text"
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      placeholder="Jalan, No. Rumah, RT/RW"
                      className="w-full px-4 py-2.5 rounded-apple-md bg-canvas-parchment border border-transparent text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ink mb-2">Kota</label>
                    <input
                      type="text"
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                      placeholder="Kota/Kabupaten"
                      className="w-full px-4 py-2.5 rounded-apple-md bg-canvas-parchment border border-transparent text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="btn-primary !py-2 !px-6 !text-sm mt-4 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={14} className="animate-spin" />
                      Menyimpan...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save size={14} />
                      Simpan Perubahan
                    </span>
                  )}
                </button>
              </motion.div>
            )}
          </div>
        </div>

        {/* ─── QUICK STATS ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-apple-lg border border-hairline-soft p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                <ShoppingBag size={18} className="text-accent" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-ink">{orders.length}</p>
                <p className="text-xs text-ink-muted48">Total Pesanan</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-apple-lg border border-hairline-soft p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                <CheckCircle size={18} className="text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-ink">{completedOrders}</p>
                <p className="text-xs text-ink-muted48">Selesai</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-apple-lg border border-hairline-soft p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
                <Clock size={18} className="text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-ink">{activeOrders}</p>
                <p className="text-xs text-ink-muted48">Sedang Diproses</p>
              </div>
            </div>
          </div>
        </div>

        {/* ─── ORDER HISTORY ─── */}
        <div className="bg-white rounded-apple-lg border border-hairline-soft overflow-hidden">
          <div className="px-6 py-5 border-b border-hairline-soft flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">Riwayat Pesanan</h2>
            <span className="text-xs text-ink-muted48">{orders.length} pesanan</span>
          </div>

          {ordersLoading ? (
            <div className="px-6 py-12 text-center">
              <Loader2 size={24} className="text-accent animate-spin mx-auto mb-3" />
              <p className="text-sm text-ink-muted48">Memuat riwayat pesanan...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="w-14 h-14 rounded-full bg-canvas-parchment flex items-center justify-center mx-auto mb-4">
                <ShoppingBag size={24} className="text-ink-muted48" />
              </div>
              <h3 className="text-sm font-semibold text-ink mb-1">Belum ada pesanan</h3>
              <p className="text-xs text-ink-muted48 mb-4">Mulai belanja untuk melihat riwayat pesanan Anda.</p>
              <Link to="/shop/qurban" className="btn-primary !py-2 !px-5 !text-sm">
                Lihat Katalog
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-hairline-soft">
              {orders.map((order, i) => (
                <Link
                  key={order.id}
                  to={`/shop/order/${order.id}`}
                >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="px-6 py-5 hover:bg-canvas-parchment/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className="text-sm font-semibold text-ink">{order.order_number}</span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-pill text-xs font-medium ${
                            order.status === 'completed'
                              ? 'bg-green-500/10 text-green-600'
                              : order.status === 'cancelled' || order.status === 'expired'
                              ? 'bg-red-500/10 text-red-600'
                              : 'bg-orange-500/10 text-orange-600'
                          }`}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </div>
                      <p className="text-sm text-ink-muted48 mb-1">
                        {order.order_items?.map((item) => `${item.product_name} (${item.product_code})`).join(', ') || 'Pesanan'}
                      </p>
                      <p className="text-xs text-ink-muted48">
                        {new Date(order.created_at).toLocaleDateString('id-ID', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="text-right flex items-center gap-2">
                      <p className="text-base font-semibold text-ink">{formatRupiah(order.total_amount)}</p>
                      <ChevronRight size={16} className="text-ink-muted48 group-hover:text-accent transition-colors" />
                    </div>
                  </div>
                </motion.div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* ─── QUICK LINKS ─── */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/shop/qurban"
            className="bg-white rounded-apple-lg border border-hairline-soft p-5 hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-apple-md bg-accent/10 flex items-center justify-center text-accent">
                <Award size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                  Katalog Qurban
                </h3>
                <p className="text-xs text-ink-muted48">Lihat koleksi hewan qurban</p>
              </div>
              <ChevronRight size={16} className="text-ink-muted48 group-hover:text-accent transition-colors" />
            </div>
          </Link>
          <Link
            to="/shop/aqiqah"
            className="bg-white rounded-apple-lg border border-hairline-soft p-5 hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-apple-md bg-accent/10 flex items-center justify-center text-accent">
                <Sparkles size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                  Katalog Aqiqah
                </h3>
                <p className="text-xs text-ink-muted48">Lihat koleksi hewan aqiqah</p>
              </div>
              <ChevronRight size={16} className="text-ink-muted48 group-hover:text-accent transition-colors" />
            </div>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
