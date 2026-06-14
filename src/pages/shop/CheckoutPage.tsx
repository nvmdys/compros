import { useState, useEffect, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, MapPin, User, Phone, FileText, Landmark,
  ShoppingBag, Loader2, CheckCircle, AlertCircle,
  Award, Utensils, Calendar, ChevronRight, Check, Copy, Upload
} from 'lucide-react';
import { useCart, CartItem } from '../../contexts/CartContext';
import { useShopAuth } from '../../contexts/ShopAuthContext';
import { createOrder } from '../../lib/orders';

function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
}

/* ─── Bank Account Info ─── */
const BANK_INFO = {
  bank: 'BCA',
  accountNumber: '6610 639 885',
  accountName: 'Kasyfurrohman Ali',
};

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, totalPrice, totalItems, clearCart } = useCart();
  const { user, profile, loading: authLoading } = useShopAuth();

  // Step state: 1 = Tinjauan & Akad, 2 = Informasi Pengiriman, 3 = Pilihan Pembayaran
  const [currentStep, setCurrentStep] = useState(1);

  // Step 2: Form state
  const [shippingName, setShippingName] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingNotes, setShippingNotes] = useState('');

  // Step 3: Payment Type
  const [paymentType, setPaymentType] = useState<'full' | 'dp'>('full');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState<{ id: string; orderNumber: string; amountPaid: number; isDp: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

  const hasQurban = items.some(item => item.type === 'qurban');
  const hasAqiqah = items.some(item => item.type === 'aqiqah');
  
  const qurbanTotal = items.filter(item => item.type === 'qurban').reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const aqiqahTotal = items.filter(item => item.type === 'aqiqah').reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Mixed DP logic: Aqiqah is 100%, Qurban is 50%
  const dpAmount = (qurbanTotal * 0.5) + aqiqahTotal;
  const remainingAmount = qurbanTotal * 0.5;

  // Pre-fill from profile
  useEffect(() => {
    if (profile) {
      setShippingName(profile.full_name || '');
      setShippingPhone(profile.phone || '');
      setShippingAddress(profile.address || '');
      setShippingCity(profile.city || '');
    } else if (user) {
      setShippingName(user.user_metadata?.full_name || '');
      setShippingPhone(user.user_metadata?.phone || '');
    }
  }, [profile, user]);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/shop/login');
    }
  }, [authLoading, user, navigate]);

  // Redirect if cart is empty (and not in success state)
  useEffect(() => {
    if (!orderSuccess && items.length === 0) {
      navigate('/shop');
    }
  }, [items, orderSuccess, navigate]);

  // Auto fallback for payment type if no Qurban items
  useEffect(() => {
    if (!hasQurban) {
      setPaymentType('full');
    }
  }, [hasQurban]);

  const copyAccountNumber = () => {
    navigator.clipboard.writeText(BANK_INFO.accountNumber.replace(/\s/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper: Serialize configurations as Markdown
  const serializeCartConfigsToMarkdown = (cartItems: CartItem[], customNotes: string): string => {
    let md = `# DETAIL LAYANAN IBADAH - GARUDA FARM\n\n`;

    const qurbans = cartItems.filter(i => i.type === 'qurban');
    const aqiqahs = cartItems.filter(i => i.type === 'aqiqah');

    if (qurbans.length > 0) {
      md += `## LAYANAN QURBAN\n\n`;
      qurbans.forEach((item, idx) => {
        md += `### Qurban #${idx + 1}: ${item.name} (${item.code})\n`;
        md += `- **Jumlah**: ${item.quantity} ekor\n`;
        md += `- **Harga Satuan**: ${formatRupiah(item.price)}\n`;
        if (item.qurbanConfig) {
          const qc = item.qurbanConfig;
          md += `- **Shohibul Qurban**: ${qc.shohibulName}\n`;
          md += `- **Tipe**: ${qc.type === 'personal' ? 'Individu / Pribadi' : 'Patungan / Bersama'}\n`;
          md += `- **Metode Distribusi**: ${qc.distribution}\n`;
          md += `- **Dokumentasi Penyembelihan**: ${qc.documentation ? 'Ya (Foto & Video Sembelih)' : 'Tidak'}\n`;
          if (qc.notes) {
            md += `- **Catatan Khusus**: ${qc.notes}\n`;
          }
        }
        md += `\n`;
      });
    }

    if (aqiqahs.length > 0) {
      md += `## LAYANAN AQIQAH\n\n`;
      aqiqahs.forEach((item, idx) => {
        md += `### Aqiqah #${idx + 1}: ${item.name} (${item.code})\n`;
        md += `- **Pilihan Paket**: Paket ${item.aqiqahTier || 'Hemat'} (${item.aqiqahGender || 'Betina'}, Nasi ${item.aqiqahNasi || 'Biasa'})\n`;
        md += `- **Jumlah Box**: ${item.aqiqahBox || 50} Box\n`;
        md += `- **Jumlah**: ${item.quantity}\n`;
        md += `- **Harga Paket**: ${formatRupiah(item.price)}\n`;
        if (item.aqiqahConfig) {
          const ac = item.aqiqahConfig;
          md += `- **Nama Anak**: ${ac.childName}\n`;
          md += `- **Jenis Kelamin Anak**: ${ac.childGender}\n`;
          md += `- **Nama Orang Tua**: ${ac.parentsName}\n`;
          md += `- **Tanggal Penyembelihan**: ${ac.aqiqahDate}\n`;
          md += `- **Waktu Pengiriman Box**: ${ac.shippingTime}\n`;
          if (ac.addOns && ac.addOns.length > 0) {
            md += `- **Menu Tambahan (Add-ons)**:\n`;
            ac.addOns.forEach(addon => {
              md += `  * ${addon.item} (${addon.quantity}x @ ${formatRupiah(addon.harga)})\n`;
            });
          }
        }
        md += `\n`;
      });
    }

    if (customNotes.trim()) {
      md += `## CATATAN KHUSUS PENGIRIMAN DARI PEMBELI\n`;
      md += `${customNotes.trim()}\n\n`;
    }

    md += `\n*Pesanan ini telah dikonfirmasi oleh pembeli pada saat checkout.*`;
    return md;
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!shippingName || !shippingPhone || !shippingAddress || !shippingCity) {
        setError('Harap lengkapi seluruh kolom bertanda * sebelum melanjutkan.');
        return;
      }
      setError('');
      setCurrentStep(3);
    }
  };

  const handlePrevStep = () => {
    setError('');
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setError('');
    setSubmitting(true);

    try {
      const finalNotes = serializeCartConfigsToMarkdown(items, shippingNotes);
      const isDp = paymentType === 'dp';
      const actualAmountToPay = isDp ? dpAmount : totalPrice;

      // Create order with bank_transfer payment method
      const order = await createOrder({
        items: items.map((item) => ({
          product_id: item.productId || null,
          product_name: item.name,
          product_code: item.code,
          category: item.category,
          quantity: item.quantity,
          unit_price: item.price,
        })),
        shipping_name: shippingName,
        shipping_phone: shippingPhone,
        shipping_address: shippingAddress,
        shipping_city: shippingCity,
        shipping_notes: finalNotes,
        total_amount_override: actualAmountToPay,
      });

      clearCart();

      setOrderSuccess({
        id: order.id,
        orderNumber: order.order_number || order.id,
        amountPaid: actualAmountToPay,
        isDp,
      });
    } catch (err: unknown) {
      console.error('[Checkout] Error:', err);
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat membuat pesanan.';
      setError(message);
    }
    setSubmitting(false);
  };

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-canvas-parchment/20">
        <Loader2 size={32} className="text-accent animate-spin" />
      </div>
    );
  }

  // Success state
  if (orderSuccess) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-apple-lg border border-hairline-soft p-8 sm:p-12 text-center shadow-lg relative overflow-hidden"
        >
          {/* Spiritual theme bg highlight */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-accent/40 via-accent to-accent/40" />

          <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
            <CheckCircle size={40} className="text-emerald-600" />
          </div>

          <h1 className="text-2xl font-bold text-ink mb-2">
            Akad Wakalah Berhasil Diterima!
          </h1>
          <p className="text-sm text-ink-muted48 mb-6 max-w-sm mx-auto">
            Semoga ibadah Anda membawa keberkahan. Silakan lakukan pembayaran melalui transfer bank berikut.
          </p>

          {/* Order Summary */}
          <div className="bg-canvas-parchment rounded-apple-md p-5 border border-hairline-soft mb-6 text-left space-y-3">
            <div className="flex justify-between border-b border-hairline-soft/80 pb-2.5">
              <span className="text-xs text-ink-muted48">Nomor Pesanan:</span>
              <span className="text-xs font-semibold text-accent font-mono">{orderSuccess.orderNumber}</span>
            </div>
            <div className="flex justify-between border-b border-hairline-soft/80 pb-2.5">
              <span className="text-xs text-ink-muted48">Jenis Pembayaran:</span>
              <span className="text-xs font-medium text-ink">
                {orderSuccess.isDp ? 'Down Payment (DP) 50%' : 'Pelunasan Penuh (100%)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-ink-muted48">Total Tagihan:</span>
              <span className="text-sm font-semibold text-accent">{formatRupiah(orderSuccess.amountPaid)}</span>
            </div>
          </div>

          {/* Bank Transfer Instructions */}
          <div className="bg-sky-50/80 rounded-apple-lg border border-sky-200/60 p-5 mb-6 text-left">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center">
                <Landmark size={16} className="text-sky-700" />
              </div>
              <div>
                <p className="text-xs font-bold text-sky-900">Transfer Bank Manual</p>
                <p className="text-[10px] text-sky-600">Silakan transfer ke rekening berikut</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-sky-700">Bank:</span>
                <span className="text-xs font-bold text-sky-900">{BANK_INFO.bank}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-sky-700">No. Rekening:</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-sky-900 font-mono tracking-wider">{BANK_INFO.accountNumber}</span>
                  <button
                    type="button"
                    onClick={copyAccountNumber}
                    className="p-1 rounded hover:bg-sky-100 transition-colors"
                    title="Salin nomor rekening"
                  >
                    {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} className="text-sky-500" />}
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-sky-700">Atas Nama:</span>
                <span className="text-xs font-bold text-sky-900">{BANK_INFO.accountName}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-sky-200/50">
                <span className="text-xs text-sky-700">Jumlah Transfer:</span>
                <span className="text-sm font-bold text-accent">{formatRupiah(orderSuccess.amountPaid)}</span>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200/60 rounded-apple-md p-3 mb-6 text-left">
            <p className="text-[11px] text-amber-800 leading-relaxed">
              <strong>Penting:</strong> Setelah melakukan transfer, segera unggah bukti pembayaran di halaman detail pesanan agar admin dapat memverifikasi pembayaran Anda.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to={`/shop/order/${orderSuccess.id}`}
              className="btn-primary !py-3.5 !px-8 !text-sm gap-2 w-full sm:w-auto shadow-md"
            >
              <Upload size={16} /> Upload Bukti Transfer
            </Link>
            <Link
              to="/shop/profile"
              className="btn-secondary !py-3.5 !px-8 !text-sm gap-2 w-full sm:w-auto border-hairline"
            >
              Lihat Semua Pesanan
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const qurbanItems = items.filter(item => item.type === 'qurban');
  const aqiqahItems = items.filter(item => item.type === 'aqiqah');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-canvas-parchment/10 min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* ─── STEPPER PROGRESS BAR ─── */}
        <div className="mb-10">
          <div className="flex items-center justify-between max-w-xl mx-auto">
            {/* Step 1 */}
            <div className="flex flex-col items-center flex-1 relative">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${currentStep >= 1 ? 'bg-accent text-white ring-4 ring-accent/15' : 'bg-white text-ink-muted48 border border-hairline'
                }`}>
                {currentStep > 1 ? <Check size={14} /> : '1'}
              </div>
              <span className={`text-[11px] font-semibold mt-2 ${currentStep >= 1 ? 'text-accent' : 'text-ink-muted48'}`}>
                Tinjauan
              </span>
              <div className="absolute top-4 left-[60%] w-full h-[2px] bg-hairline-soft -z-10 hidden sm:block" />
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center flex-1 relative">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${currentStep >= 2 ? 'bg-accent text-white ring-4 ring-accent/15' : 'bg-white text-ink-muted48 border border-hairline'
                }`}>
                {currentStep > 2 ? <Check size={14} /> : '2'}
              </div>
              <span className={`text-[11px] font-semibold mt-2 ${currentStep >= 2 ? 'text-accent' : 'text-ink-muted48'}`}>
                Informasi Pengiriman
              </span>
              <div className="absolute top-4 left-[60%] w-full h-[2px] bg-hairline-soft -z-10 hidden sm:block" />
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${currentStep >= 3 ? 'bg-accent text-white ring-4 ring-accent/15' : 'bg-white text-ink-muted48 border border-hairline'
                }`}>
                3
              </div>
              <span className={`text-[11px] font-semibold mt-2 ${currentStep >= 3 ? 'text-accent' : 'text-ink-muted48'}`}>
                Pembayaran
              </span>
            </div>
          </div>
        </div>

        {/* ─── HEADER ─── */}
        <div className="flex items-center gap-3 mb-8">
          {currentStep > 1 ? (
            <button
              onClick={handlePrevStep}
              className="w-9 h-9 rounded-full bg-white border border-hairline shadow-sm flex items-center justify-center hover:bg-canvas-parchment/60 transition-colors"
            >
              <ArrowLeft size={16} className="text-ink" />
            </button>
          ) : (
            <Link
              to="/shop"
              className="w-9 h-9 rounded-full bg-white border border-hairline shadow-sm flex items-center justify-center hover:bg-canvas-parchment/60 transition-colors"
            >
              <ArrowLeft size={16} className="text-ink" />
            </Link>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">Penyelesaian Layanan Ibadah</h1>
            <p className="text-xs text-ink-muted48">{totalItems} Layanan Ibadah · Total: {formatRupiah(totalPrice)}</p>
          </div>
        </div>

        {/* Error Bar */}
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 p-4 rounded-apple-md bg-accent/5 border border-accent/15 text-accent text-sm flex items-center gap-2"
          >
            <AlertCircle size={16} className="flex-shrink-0" />
            {error}
          </motion.div>
        )}

        <form onSubmit={currentStep === 3 ? handleSubmit : (e) => e.preventDefault()}>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 items-start">

            {/* ─── LEFT: MULTI-STEP CONTENT ─── */}
            <div className="lg:col-span-3 space-y-6">

              {/* ─── STEP 1: TINJAUAN ─── */}
              {currentStep === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  {/* Qurban Items Card */}
                  {qurbanItems.length > 0 && (
                    <div className="bg-white rounded-apple-lg border border-hairline-soft p-6 shadow-sm">
                      <div className="flex items-center gap-2 border-b border-hairline-soft pb-4 mb-4">
                        <Award className="text-accent" size={18} />
                        <h2 className="text-base font-bold text-ink">Tinjauan Shohibul Qurban</h2>
                      </div>
                      <div className="divide-y divide-hairline-soft">
                        {qurbanItems.map((item) => (
                          <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="font-semibold text-ink text-sm">{item.name}</h3>
                                <p className="text-xs text-ink-muted48 mt-0.5">{item.quantity} Ekor · {formatRupiah(item.price)}</p>
                              </div>
                              <span className="text-xs font-semibold text-accent font-mono bg-accent/5 px-2 py-1 rounded">
                                {item.code}
                              </span>
                            </div>

                            {item.qurbanConfig && (
                              <div className="bg-canvas-parchment rounded-apple-md p-3 text-xs space-y-2 border border-hairline-soft/60">
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <p className="text-ink-muted48">Nama Shohibul:</p>
                                    <p className="font-medium text-ink">{item.qurbanConfig.shohibulName}</p>
                                  </div>
                                  <div>
                                    <p className="text-ink-muted48">Tipe Hewan:</p>
                                    <p className="font-medium text-ink capitalize">{item.qurbanConfig.type === 'personal' ? 'Individu' : 'Patungan'}</p>
                                  </div>
                                  <div className="col-span-2">
                                    <p className="text-ink-muted48">Metode Distribusi:</p>
                                    <p className="font-medium text-ink">{item.qurbanConfig.distribution}</p>
                                  </div>
                                  <div>
                                    <p className="text-ink-muted48">Dokumentasi:</p>
                                    <p className="font-medium text-ink">{item.qurbanConfig.documentation ? 'Foto & Video' : 'Tidak Perlu'}</p>
                                  </div>
                                </div>
                                {item.qurbanConfig.notes && (
                                  <div className="border-t border-hairline-soft/55 pt-2 mt-2">
                                    <p className="text-ink-muted48">Catatan Khusus:</p>
                                    <p className="font-serif italic text-ink">{item.qurbanConfig.notes}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Aqiqah Items Card */}
                  {aqiqahItems.length > 0 && (
                    <div className="bg-white rounded-apple-lg border border-hairline-soft p-6 shadow-sm">
                      <div className="flex items-center gap-2 border-b border-hairline-soft pb-4 mb-4">
                        <Utensils className="text-accent" size={18} />
                        <h2 className="text-base font-bold text-ink">Tinjauan Data Aqiqah</h2>
                      </div>
                      <div className="divide-y divide-hairline-soft">
                        {aqiqahItems.map((item) => (
                          <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="font-semibold text-ink text-sm">{item.name}</h3>
                                <p className="text-xs text-ink-muted48 mt-0.5">
                                  Paket {item.aqiqahTier} ({item.aqiqahGender}, Nasi {item.aqiqahNasi}) · {item.aqiqahBox} Box · {formatRupiah(item.price)}
                                </p>
                              </div>
                              <span className="text-xs font-semibold text-accent font-mono bg-accent/5 px-2 py-1 rounded">
                                {item.code}
                              </span>
                            </div>

                            {item.aqiqahConfig && (
                              <div className="bg-canvas-parchment rounded-apple-md p-3 text-xs space-y-2 border border-hairline-soft/60">
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <p className="text-ink-muted48">Nama Anak:</p>
                                    <p className="font-semibold text-ink">{item.aqiqahConfig.childName} ({item.aqiqahConfig.childGender})</p>
                                  </div>
                                  <div>
                                    <p className="text-ink-muted48">Orang Tua:</p>
                                    <p className="font-medium text-ink">{item.aqiqahConfig.parentsName}</p>
                                  </div>
                                  <div>
                                    <p className="text-ink-muted48">Tanggal Sembelih:</p>
                                    <p className="font-semibold text-accent flex items-center gap-1">
                                      <Calendar size={12} /> {item.aqiqahConfig.aqiqahDate}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-ink-muted48">Waktu Kirim Box:</p>
                                    <p className="font-medium text-ink">{item.aqiqahConfig.shippingTime}</p>
                                  </div>
                                </div>

                                {item.aqiqahConfig.addOns && item.aqiqahConfig.addOns.length > 0 && (
                                  <div className="border-t border-hairline-soft/55 pt-2 mt-2">
                                    <p className="text-ink-muted48 font-medium">Menu Tambahan (Add-ons):</p>
                                    <div className="flex flex-wrap gap-1.5 mt-1">
                                      {item.aqiqahConfig.addOns.map((addon, index) => (
                                        <span key={index} className="bg-white border border-hairline-soft/80 text-ink text-[10px] px-2 py-0.5 rounded-full">
                                          {addon.item} ({addon.quantity}x)
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </motion.div>
              )}

              {/* ─── STEP 2: SHIPPING / CONTACT INFO ─── */}
              {currentStep === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white rounded-apple-lg border border-hairline-soft p-6 shadow-sm">
                    <h2 className="text-base font-bold text-ink mb-5 flex items-center gap-2 border-b border-hairline-soft pb-4">
                      <MapPin size={18} className="text-accent" />
                      Detail Penerima & Kontak
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="checkout-name" className="block text-xs font-semibold text-ink mb-2">
                          Nama Pemesan / Penerima Sertifikat *
                        </label>
                        <div className="relative">
                          <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
                          <input
                            id="checkout-name"
                            type="text"
                            value={shippingName}
                            onChange={(e) => setShippingName(e.target.value)}
                            placeholder="Nama Lengkap"
                            required
                            className="w-full pl-11 pr-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-xs sm:text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="checkout-phone" className="block text-xs font-semibold text-ink mb-2">
                          Nomor WhatsApp Aktif *
                        </label>
                        <div className="relative">
                          <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
                          <input
                            id="checkout-phone"
                            type="tel"
                            value={shippingPhone}
                            onChange={(e) => setShippingPhone(e.target.value)}
                            placeholder="08xxxxxxxxxx"
                            required
                            className="w-full pl-11 pr-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-xs sm:text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                          />
                        </div>
                        <p className="text-[10px] text-ink-muted48 mt-1.5 leading-relaxed">
                          Nomor ini wajib aktif untuk keperluan pengiriman foto & video dokumentasi sembelih.
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="checkout-address" className="block text-xs font-semibold text-ink mb-2">
                          Alamat Lengkap Pemesan / Pengiriman *
                        </label>
                        <div className="relative">
                          <MapPin size={15} className="absolute left-4 top-3.5 text-ink-muted48" />
                          <textarea
                            id="checkout-address"
                            value={shippingAddress}
                            onChange={(e) => setShippingAddress(e.target.value)}
                            placeholder="Jalan, No. Rumah, RT/RW, Kelurahan, Kecamatan"
                            required
                            rows={3}
                            className="w-full pl-11 pr-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-xs sm:text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all resize-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="checkout-city" className="block text-xs font-semibold text-ink mb-2">
                          Kota/Kabupaten *
                        </label>
                        <input
                          id="checkout-city"
                          type="text"
                          value={shippingCity}
                          onChange={(e) => setShippingCity(e.target.value)}
                          placeholder="Contoh: Jakarta Selatan"
                          required
                          className="w-full px-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-xs sm:text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label htmlFor="checkout-notes" className="block text-xs font-semibold text-ink mb-2">
                          Catatan Tambahan untuk Kurir (Opsional)
                        </label>
                        <div className="relative">
                          <FileText size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
                          <input
                            id="checkout-notes"
                            type="text"
                            value={shippingNotes}
                            onChange={(e) => setShippingNotes(e.target.value)}
                            placeholder="Contoh: Bel rumah warna hitam"
                            className="w-full pl-11 pr-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-xs sm:text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="btn-secondary !py-3.5 flex-1 justify-center border-hairline"
                    >
                      Kembali
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="btn-primary !py-3.5 flex-[2] justify-center gap-2 shadow-md text-xs sm:text-sm"
                    >
                      Lanjut ke Pembayaran <ChevronRight size={16} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ─── STEP 3: PAYMENT METHOD & PLAN SELECTION ─── */}
              {currentStep === 3 && (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  {/* Payment Type Selection */}
                  <div className="bg-white rounded-apple-lg border border-hairline-soft p-6 shadow-sm space-y-5">
                    <div>
                      <h2 className="text-base font-bold text-ink">Pilih Rencana Pembayaran</h2>
                      <p className="text-xs text-ink-muted48 mt-0.5">Pilih pembayaran penuh sekarang atau booking DP 50% terlebih dahulu</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Option A: Full Payment */}
                      <div
                        onClick={() => setPaymentType('full')}
                        className={`border rounded-apple-lg p-5 cursor-pointer flex flex-col justify-between transition-all duration-200 ${paymentType === 'full'
                            ? 'bg-accent/5 border-accent ring-2 ring-accent/10 shadow-sm'
                            : 'bg-white border-hairline-soft hover:bg-canvas-parchment/20'
                          }`}
                      >
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-ink">Bayar Lunas (100%)</span>
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${paymentType === 'full' ? 'bg-accent border-accent text-white' : 'border-hairline'
                              }`}>
                              {paymentType === 'full' && <Check size={10} strokeWidth={3} />}
                            </div>
                          </div>
                          <p className="text-[11px] text-ink-muted48 leading-relaxed">
                            Lunasi seluruh tagihan ibadah Anda hari ini melalui transfer bank untuk penyelesaian akad langsung.
                          </p>
                        </div>
                        <div className="border-t border-hairline-soft/70 pt-3 mt-4 flex justify-between items-center">
                          <span className="text-[10px] text-ink-muted48">Tagihan Sekarang:</span>
                          <span className="text-sm font-bold text-accent">{formatRupiah(totalPrice)}</span>
                        </div>
                      </div>

                      {/* Option B: DP 50% (Only if Qurban exists) */}
                      {hasQurban ? (
                        <div
                          onClick={() => setPaymentType('dp')}
                          className={`border rounded-apple-lg p-5 cursor-pointer flex flex-col justify-between transition-all duration-200 ${paymentType === 'dp'
                              ? 'bg-accent/5 border-accent ring-2 ring-accent/10 shadow-sm'
                              : 'bg-white border-hairline-soft hover:bg-canvas-parchment/20'
                            }`}
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-ink">Down Payment DP (50%)</span>
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${paymentType === 'dp' ? 'bg-accent border-accent text-white' : 'border-hairline'
                                }`}>
                                {paymentType === 'dp' && <Check size={10} strokeWidth={3} />}
                              </div>
                            </div>
                            <p className="text-[11px] text-ink-muted48 leading-relaxed">
                              {hasAqiqah 
                                ? 'Pembayaran DP 50% khusus produk Qurban. Produk Layanan Aqiqah wajib dibayar penuh (100%).'
                                : 'Khusus pemesanan Qurban: Amankan alokasi hewan Anda sekarang dengan membayar 50%, sisa tagihan dilunasi H-3 Idul Adha.'}
                            </p>
                          </div>
                          <div className="border-t border-hairline-soft/70 pt-3 mt-4 flex justify-between items-center">
                            <span className="text-[10px] text-ink-muted48">Tagihan Sekarang:</span>
                            <span className="text-sm font-bold text-accent">{formatRupiah(dpAmount)}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="border border-dashed border-hairline-soft/80 rounded-apple-lg p-5 bg-canvas-parchment/40 opacity-70 flex flex-col justify-center">
                          <p className="text-[11px] text-ink-muted48 text-center leading-relaxed">
                            Fitur DP 50% Booking hanya tersedia jika keranjang belanja Anda berisi produk **Layanan Qurban**.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Billing transparency */}
                  <div className="bg-canvas-parchment rounded-apple-lg border border-hairline-soft p-5 space-y-4">
                    <h3 className="text-xs font-bold text-ink uppercase tracking-wider">Rincian Rencana Pembayaran</h3>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-ink-muted48">Subtotal Layanan Ibadah:</span>
                        <span className="text-ink font-semibold">{formatRupiah(totalPrice)}</span>
                      </div>
                      <div className="flex justify-between border-b border-hairline-soft/70 pb-2">
                        <span className="text-ink-muted48">Biaya Layanan & Pengiriman:</span>
                        <span className="text-emerald-600 font-semibold">Gratis (Rp 0)</span>
                      </div>

                      {paymentType === 'dp' ? (
                        <>
                          <div className="flex justify-between pt-1">
                            <span className="text-ink-muted48">Bayar Booking Hari Ini:</span>
                            <span className="text-sm font-bold text-accent">{formatRupiah(dpAmount)}</span>
                          </div>
                          <div className="flex justify-between text-ink-muted48">
                            <span>Sisa Pelunasan Nanti:</span>
                            <span>{formatRupiah(remainingAmount)}</span>
                          </div>
                          <div className="bg-accent/5 text-[10px] text-accent p-3 rounded-apple-md border border-accent/10 mt-3 leading-relaxed">
                            **Info Pelunasan**: Pelunasan sisa tagihan dilakukan selambat-lambatnya **H-3 pelaksanaan Idul Adha**. Layanan penagihan pelunasan akan dikirimkan otomatis melalui pesan WhatsApp oleh Admin.
                          </div>
                        </>
                      ) : (
                        <div className="flex justify-between pt-1">
                          <span className="text-ink font-semibold">Total Tagihan Lunas (100%):</span>
                          <span className="text-sm font-bold text-accent">{formatRupiah(totalPrice)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bank Transfer Instructions */}
                  <div className="bg-sky-50/80 rounded-apple-lg border border-sky-200/60 p-5 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                        <Landmark size={18} className="text-sky-700" />
                      </div>
                      <div className="text-xs space-y-1">
                        <p className="font-bold text-sky-900">Transfer Bank Manual — BCA</p>
                        <p className="text-sky-700 leading-relaxed">
                          Setelah konfirmasi, lakukan transfer ke rekening berikut. Kemudian unggah bukti transfer di halaman detail pesanan Anda.
                        </p>
                      </div>
                    </div>

                    <div className="bg-white rounded-apple-md border border-sky-200/40 p-4 space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-sky-700">Bank:</span>
                        <span className="text-xs font-bold text-sky-900">{BANK_INFO.bank}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-sky-700">No. Rekening:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-sky-900 font-mono tracking-wider">{BANK_INFO.accountNumber}</span>
                          <button
                            type="button"
                            onClick={copyAccountNumber}
                            className="p-1 rounded hover:bg-sky-50 transition-colors"
                          >
                            {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} className="text-sky-500" />}
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-sky-700">Atas Nama:</span>
                        <span className="text-xs font-bold text-sky-900">{BANK_INFO.accountName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handlePrevStep}
                      className="btn-secondary !py-3.5 flex-1 justify-center border-hairline disabled:opacity-50"
                    >
                      Kembali
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary !py-3.5 flex-[2] justify-center gap-2 shadow-md disabled:opacity-60 disabled:cursor-not-allowed text-xs sm:text-sm"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Memproses Ibadah Anda...
                        </>
                      ) : (
                        <>
                          Konfirmasi Akad & Pesan · {formatRupiah(paymentType === 'dp' ? dpAmount : totalPrice)}
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}

            </div>

            {/* ─── RIGHT: SIDE ORDER SUMMARY ─── */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-apple-lg border border-hairline-soft overflow-hidden lg:sticky lg:top-24 shadow-sm">
                <div className="px-6 py-4 border-b border-hairline-soft">
                  <h2 className="text-sm font-bold text-ink flex items-center gap-2">
                    <ShoppingBag size={16} className="text-accent" />
                    Detail Keranjang
                  </h2>
                </div>

                {/* Items List */}
                <div className="px-6 py-3 divide-y divide-hairline-soft max-h-[300px] overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex gap-3 items-start">
                        {item.imageUrl ? (
                          <div className="w-11 h-11 rounded bg-canvas-parchment overflow-hidden flex-shrink-0 border border-hairline-soft">
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-11 h-11 rounded bg-accent/5 flex items-center justify-center text-accent flex-shrink-0 border border-hairline-soft">
                            {item.type === 'qurban' ? <Award size={18} /> : <Utensils size={18} />}
                          </div>
                        )}
                        <div className="flex-1 min-w-0 text-xs">
                          <h4 className="font-semibold text-ink truncate">{item.name}</h4>
                          <p className="text-ink-muted48 mt-0.5">
                            {item.quantity} × {formatRupiah(item.price)}
                          </p>
                          {item.type === 'aqiqah' && (
                            <p className="text-[10px] text-accent mt-0.5 font-medium">
                              Paket {item.aqiqahTier} · {item.aqiqahBox} Box
                            </p>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0 text-xs font-semibold text-ink">
                          {formatRupiah(item.price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Billing Summary Box */}
                <div className="px-6 py-4 border-t border-hairline-soft bg-canvas-parchment/40 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink-muted48">Subtotal:</span>
                    <span className="text-ink font-semibold">{formatRupiah(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted48">Pengiriman:</span>
                    <span className="text-emerald-600 font-semibold">Gratis</span>
                  </div>

                  {currentStep === 3 && paymentType === 'dp' && (
                    <div className="border-t border-dashed border-hairline-soft/80 pt-2 mt-2 space-y-1">
                      <div className="flex justify-between text-ink-muted48">
                        <span>Skema Pembayaran:</span>
                        <span>{hasAqiqah ? 'DP Qurban + Full Aqiqah' : 'Down Payment 50%'}</span>
                      </div>
                      <div className="flex justify-between text-ink font-semibold">
                        <span>Tagihan Sekarang:</span>
                        <span className="text-accent">{formatRupiah(dpAmount)}</span>
                      </div>
                      <div className="flex justify-between text-ink-muted48 text-[10px]">
                        <span>Sisa Pelunasan:</span>
                        <span>{formatRupiah(remainingAmount)}</span>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-hairline-soft pt-3 mt-3 flex justify-between items-center">
                    <span className="text-sm font-bold text-ink">Total Rencana:</span>
                    <span className="text-base font-bold text-accent">
                      {currentStep === 3 && paymentType === 'dp' ? formatRupiah(dpAmount) : formatRupiah(totalPrice)}
                    </span>
                  </div>

                  {currentStep === 1 && (
                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="btn-primary w-full justify-center !py-3.5 gap-2 shadow-md text-xs sm:text-sm"
                      >
                        Lanjut ke Informasi Pengiriman <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </form>
      </motion.div>
    </div>
  );
}
