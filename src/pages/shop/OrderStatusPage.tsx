import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, CheckCircle, AlertTriangle,
  Landmark, Loader2, RefreshCw,
  MapPin, Phone, User as UserIcon,
  Award, Utensils, ShieldCheck, Download, Play, Eye, X,
  Upload, ImageIcon, Copy, Check
} from 'lucide-react';
import { fetchOrderById, uploadPaymentProof, getPaymentProofUrl, ORDER_STATUS_LABELS, type OrderWithItems } from '../../lib/orders';

function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
}

/* ─── Bank Account Info ─── */
const BANK_INFO = {
  bank: 'BCA',
  accountNumber: '6610 639 885',
  accountName: 'Kasyfurrohman Ali',
};

function statusColor(status: string): string {
  switch (status) {
    case 'paid':
    case 'completed':
      return 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20';
    case 'cancelled':
    case 'failed':
      return 'bg-rose-500/10 text-rose-700 border-rose-500/20';
    case 'awaiting_payment':
    case 'pending':
      return 'bg-amber-500/10 text-amber-700 border-amber-500/20';
    case 'awaiting_verification':
      return 'bg-violet-500/10 text-violet-700 border-violet-500/20';
    case 'processing':
    case 'shipped':
      return 'bg-sky-500/10 text-sky-700 border-sky-500/20';
    default:
      return 'bg-gray-500/10 text-gray-700 border-gray-500/20';
  }
}

export function OrderStatusPage() {
  const { orderId } = useParams<{ orderId: string }>();

  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Proof image signed URL
  const [proofImageUrl, setProofImageUrl] = useState<string | null>(null);


  // Copy state
  const [copied, setCopied] = useState(false);

  const copyAccountNumber = () => {
    navigator.clipboard.writeText(BANK_INFO.accountNumber.replace(/\s/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadOrder = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchOrderById(orderId);
      if (!data) {
        setError('Pesanan tidak ditemukan.');
      } else {
        setOrder(data);
        // Load proof image if exists
        if (data.payment_proof_url) {
          const url = await getPaymentProofUrl(data.payment_proof_url);
          setProofImageUrl(url);
        }
      }
    } catch (err) {
      console.error('Failed to load order:', err);
      setError('Gagal memuat data pesanan.');
    }
    setLoading(false);
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Format file tidak didukung. Gunakan JPG, PNG, atau WebP.');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran file maksimal 5MB.');
      return;
    }

    setError('');
    setUploadFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle upload
  const handleUpload = async () => {
    if (!uploadFile || !order) return;

    setUploading(true);
    setError('');

    try {
      await uploadPaymentProof(order.id, uploadFile);
      setUploadSuccess(true);
      setUploadFile(null);
      setUploadPreview(null);
      // Reload order to get updated status
      await loadOrder();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal mengunggah bukti pembayaran.';
      setError(message);
    }
    setUploading(false);
  };

  // Helper: Extract names from shipping_notes
  const extractShohibulNames = (notes: string): { name: string; type: 'Qurban' | 'Aqiqah' }[] => {
    const list: { name: string; type: 'Qurban' | 'Aqiqah' }[] = [];
    if (!notes) return list;

    const lines = notes.split('\n');
    lines.forEach((line) => {
      if (line.includes('Shohibul Qurban:')) {
        const namePart = line.split('Shohibul Qurban:')[1];
        if (namePart) list.push({ name: namePart.trim(), type: 'Qurban' });
      } else if (line.includes('Nama Anak:')) {
        const namePart = line.split('Nama Anak:')[1];
        if (namePart) {
          const cleanedName = namePart.split('(')[0].trim();
          list.push({ name: cleanedName, type: 'Aqiqah' });
        }
      }
    });

    if (list.length === 0 && order) {
      list.push({ name: order.shipping_name, type: 'Qurban' });
    }
    return list;
  };

  // Helper: Simple markdown details renderer
  const parseMarkdownToReact = (notes: string) => {
    if (!notes) return null;
    if (!notes.includes('# DETAIL LAYANAN IBADAH')) {
      return (
        <div className="bg-canvas-parchment/60 rounded-apple-md p-4 border border-hairline-soft/80 text-xs sm:text-sm text-ink leading-relaxed">
          {notes}
        </div>
      );
    }

    const lines = notes.split('\n');
    return (
      <div className="space-y-3 bg-canvas-parchment/30 rounded-apple-lg border border-hairline-soft p-4 sm:p-5">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (!trimmed) return null;

          if (trimmed.startsWith('# ')) {
            return (
              <h3 key={idx} className="text-xs font-bold text-ink-muted48 uppercase tracking-wider border-b border-hairline-soft/80 pb-2 mb-2 flex items-center gap-2">
                {trimmed.replace('# ', '')}
              </h3>
            );
          }
          if (trimmed.startsWith('## ')) {
            return (
              <h4 key={idx} className="text-xs sm:text-sm font-bold text-accent mt-4 flex items-center gap-1.5">
                {trimmed.replace('## ', '')}
              </h4>
            );
          }
          if (trimmed.startsWith('### ')) {
            return (
              <h5 key={idx} className="text-xs font-semibold text-ink mt-3 bg-white px-2.5 py-1 rounded border border-hairline-soft/60">
                {trimmed.replace('### ', '')}
              </h5>
            );
          }
          if (trimmed.startsWith('- ')) {
            const content = trimmed.replace('- ', '');
            const boldMatch = content.match(/\*\*(.*?)\*\*:(.*)/);
            if (boldMatch) {
              return (
                <div key={idx} className="flex justify-between text-xs pl-3 py-1 border-b border-hairline-soft/30 last:border-0">
                  <span className="text-ink-muted48">{boldMatch[1]}</span>
                  <span className="font-medium text-ink text-right">{boldMatch[2].trim()}</span>
                </div>
              );
            }
            const generalBoldMatch = content.match(/\*\*(.*?)\*\*(.*)/);
            if (generalBoldMatch) {
              return (
                <div key={idx} className="flex justify-between text-xs pl-3 py-1 border-b border-hairline-soft/30 last:border-0">
                  <span className="text-ink-muted48">{generalBoldMatch[1]}</span>
                  <span className="font-medium text-ink text-right">{generalBoldMatch[2].trim()}</span>
                </div>
              );
            }
            return (
              <div key={idx} className="text-xs pl-3 text-ink py-1">
                {content}
              </div>
            );
          }
          if (trimmed.startsWith('*') && trimmed.endsWith('*')) {
            return (
              <p key={idx} className="text-[10px] text-emerald-700 font-serif italic mt-4 text-center bg-emerald-50/40 p-2.5 rounded border border-emerald-600/10">
                {trimmed.replace(/\*/g, '')}
              </p>
            );
          }
          return (
            <p key={idx} className="text-xs text-ink-muted48 pl-3">
              {trimmed}
            </p>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-canvas-parchment/10">
        <div className="text-center">
          <Loader2 size={32} className="text-accent animate-spin mx-auto mb-3" />
          <p className="text-sm text-ink-muted48">Memuat detail layanan ibadah...</p>
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={28} className="text-accent" />
        </div>
        <h2 className="text-lg font-semibold text-ink mb-2">Layanan Tidak Ditemukan</h2>
        <p className="text-sm text-ink-muted48 mb-6">{error}</p>
        <Link to="/shop/profile" className="btn-primary !py-2 !px-6 !text-sm">
          Kembali ke Profil
        </Link>
      </div>
    );
  }

  if (!order) return null;

  const isQurbanOrder = order.order_items?.some(i => i.category === 'Qurban');
  const isAqiqahOrder = order.order_items?.some(i => i.category === 'Aqiqah');

  const shohibuls = extractShohibulNames(order.shipping_notes);
  const showUploadSection = ['pending', 'awaiting_payment'].includes(order.status) &&
    ['unpaid', 'pending'].includes(order.payment_status);
  const showProofUploaded = order.status === 'awaiting_verification' || (order.payment_proof_url && order.payment_status !== 'paid');

  // Setup Qurban Steps
  const qurbanSteps = [
    {
      title: 'Akad & Booking',
      desc: 'Akad Wakalah Bil Ujrah sah disepakati.',
      isDone: true,
      active: true
    },
    {
      title: 'Transfer & Verifikasi',
      desc: order.status === 'pending' || order.status === 'awaiting_payment'
        ? 'Menunggu pembayaran transfer bank manual.'
        : order.status === 'awaiting_verification'
          ? 'Bukti transfer sudah diunggah. Menunggu verifikasi admin.'
          : 'Pembayaran telah diverifikasi oleh admin.',
      isDone: ['paid', 'processing', 'shipped', 'completed'].includes(order.status) || order.payment_status === 'paid',
      active: ['awaiting_verification', 'paid', 'processing', 'shipped', 'completed'].includes(order.status) || order.payment_status === 'paid'
    },
    {
      title: 'Penyembelihan Syariat',
      desc: 'Penyembelihan dilakukan pada hari H Idul Adha sesuai fiqih qurban.',
      isDone: ['processing', 'shipped', 'completed'].includes(order.status),
      active: ['processing', 'shipped', 'completed'].includes(order.status)
    },
    {
      title: 'Distribusi Sosial',
      desc: 'Daging didistribusikan ke penerima manfaat / desa pelosok tertinggal.',
      isDone: ['shipped', 'completed'].includes(order.status),
      active: ['shipped', 'completed'].includes(order.status)
    },
    {
      title: 'Dokumentasi & Sertifikat',
      desc: 'Foto & video penyembelihan terunggah dan sertifikat resmi tersedia.',
      isDone: order.status === 'completed',
      active: order.status === 'completed'
    }
  ];

  // Setup Aqiqah Steps
  const aqiqahSteps = [
    {
      title: 'Akad & Booking',
      desc: 'Akad Wakalah bil Ujrah sah disepakati.',
      isDone: true,
      active: true
    },
    {
      title: 'Transfer & Verifikasi',
      desc: order.status === 'pending' || order.status === 'awaiting_payment'
        ? 'Menunggu pembayaran transfer bank manual.'
        : order.status === 'awaiting_verification'
          ? 'Bukti transfer sudah diunggah. Menunggu verifikasi admin.'
          : 'Pembayaran telah diverifikasi oleh admin.',
      isDone: ['paid', 'processing', 'shipped', 'completed'].includes(order.status) || order.payment_status === 'paid',
      active: ['awaiting_verification', 'paid', 'processing', 'shipped', 'completed'].includes(order.status) || order.payment_status === 'paid'
    },
    {
      title: 'Memasak Higienis',
      desc: 'Olahan daging disembelih syar\'i dan dimasak oleh koki ahli kami.',
      isDone: ['processing', 'shipped', 'completed'].includes(order.status),
      active: ['processing', 'shipped', 'completed'].includes(order.status)
    },
    {
      title: 'Pengiriman Box Aqiqah',
      desc: 'Paket box nasi diantarkan tepat waktu ke titik lokasi tujuan.',
      isDone: ['shipped', 'completed'].includes(order.status),
      active: ['shipped', 'completed'].includes(order.status)
    },
    {
      title: 'Tunaian Berkah',
      desc: 'Ibadah Aqiqah selesai ditunaikan secara sah & berkah.',
      isDone: order.status === 'completed',
      active: order.status === 'completed'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-canvas-parchment/10 min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex items-center gap-3 bg-white p-4 rounded-apple-lg border border-hairline-soft shadow-sm">
          <Link
            to="/shop/profile"
            className="w-8 h-8 rounded-full bg-canvas-parchment flex items-center justify-center hover:bg-black/[0.04] transition-colors"
          >
            <ArrowLeft size={16} className="text-ink" />
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-ink tracking-tight">Detail Progress Layanan</h1>
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${statusColor(order.status)}`}>
                {ORDER_STATUS_LABELS[order.status as keyof typeof ORDER_STATUS_LABELS] || order.status}
              </span>
            </div>
            <p className="text-[11px] text-ink-muted48 font-mono mt-0.5">{order.order_number}</p>
          </div>
          <button
            type="button"
            onClick={loadOrder}
            className="w-8 h-8 rounded-full bg-canvas-parchment flex items-center justify-center hover:bg-black/[0.04] transition-colors"
            title="Refresh Status"
          >
            <RefreshCw size={14} className="text-ink-muted48" />
          </button>
        </div>

        {/* Upload Success Notification */}
        {uploadSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-apple-lg bg-emerald-50 border border-emerald-500/20 text-emerald-800 text-xs sm:text-sm flex items-center gap-3"
          >
            <CheckCircle size={20} className="text-emerald-600 flex-shrink-0" />
            <div>
              <p className="font-bold">Bukti Pembayaran Berhasil Diunggah!</p>
              <p className="text-[11px] opacity-90 mt-0.5">Admin kami akan segera memverifikasi pembayaran Anda. Harap tunggu konfirmasi.</p>
            </div>
          </motion.div>
        )}

        {/* Error Notification */}
        {error && order && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-apple-lg bg-rose-50 border border-rose-500/20 text-rose-800 text-xs sm:text-sm flex items-center gap-3"
          >
            <AlertTriangle size={20} className="text-rose-600 flex-shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* ─── LEFT: TIMELINE & DETAILS ─── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Qurban Specialized Timeline */}
            {isQurbanOrder && (
              <div className="bg-white rounded-apple-lg border border-hairline-soft p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-2 border-b border-hairline-soft pb-3.5">
                  <Award className="text-accent" size={18} />
                  <h2 className="text-sm font-bold text-ink">Timeline Progress Layanan Qurban</h2>
                </div>

                <div className="relative pl-5 border-l-2 border-hairline-soft/80 space-y-6">
                  {qurbanSteps.map((step, idx) => (
                    <div key={idx} className="relative">
                      <div className={`absolute -left-[29px] top-0.5 w-4 h-4 rounded-full flex items-center justify-center border transition-all duration-300 ${
                        step.isDone
                          ? 'bg-accent border-accent text-white'
                          : 'bg-white border-hairline-soft text-ink-muted48'
                      }`}>
                        {step.isDone && <CheckCircle size={10} className="stroke-[3]" />}
                      </div>

                      <div className={step.active ? 'opacity-100' : 'opacity-50'}>
                        <h4 className={`text-xs font-bold ${step.active ? 'text-ink' : 'text-ink-muted48'}`}>
                          {step.title}
                        </h4>
                        <p className="text-[10px] sm:text-xs text-ink-muted48 mt-1 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Aqiqah Specialized Timeline */}
            {isAqiqahOrder && (
              <div className="bg-white rounded-apple-lg border border-hairline-soft p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-2 border-b border-hairline-soft pb-3.5">
                  <Utensils className="text-accent" size={18} />
                  <h2 className="text-sm font-bold text-ink">Timeline Progress Layanan Aqiqah</h2>
                </div>

                <div className="relative pl-5 border-l-2 border-hairline-soft/80 space-y-6">
                  {aqiqahSteps.map((step, idx) => (
                    <div key={idx} className="relative">
                      <div className={`absolute -left-[29px] top-0.5 w-4 h-4 rounded-full flex items-center justify-center border transition-all duration-300 ${
                        step.isDone
                          ? 'bg-accent border-accent text-white'
                          : 'bg-white border-hairline-soft text-ink-muted48'
                      }`}>
                        {step.isDone && <CheckCircle size={10} className="stroke-[3]" />}
                      </div>

                      <div className={step.active ? 'opacity-100' : 'opacity-50'}>
                        <h4 className={`text-xs font-bold ${step.active ? 'text-ink' : 'text-ink-muted48'}`}>
                          {step.title}
                        </h4>
                        <p className="text-[10px] sm:text-xs text-ink-muted48 mt-1 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Structured Ibadah details (Parsed notes) */}
            <div className="bg-white rounded-apple-lg border border-hairline-soft p-5 sm:p-6 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-ink flex items-center gap-2 border-b border-hairline-soft pb-3">
                <ShieldCheck size={18} className="text-accent" />
                Konfigurasi Detail Akad Syariat
              </h2>
              {parseMarkdownToReact(order.shipping_notes.replace(/- \*\*Alamat Pengiriman Box\*\*:.*(\n|$)/g, ''))}
            </div>


          </div>

          {/* ─── RIGHT: BILLING, PAYMENT & SHIPPING METADATA ─── */}
          <div className="space-y-6">

            {/* Bank Transfer Instructions (if awaiting payment) */}
            {showUploadSection && (
              <div className="bg-sky-50/80 rounded-apple-lg border border-sky-200/60 p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center">
                    <Landmark size={16} className="text-sky-700" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-sky-900">Instruksi Pembayaran</p>
                    <p className="text-[10px] text-sky-600">Transfer ke rekening berikut</p>
                  </div>
                </div>

                <div className="bg-white rounded-apple-md border border-sky-200/40 p-4 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-sky-700">Bank:</span>
                    <span className="text-xs font-bold text-sky-900">{BANK_INFO.bank}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-sky-700">No. Rekening:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-sky-900 font-mono tracking-wider">{BANK_INFO.accountNumber}</span>
                      <button type="button" onClick={copyAccountNumber} className="p-0.5 rounded hover:bg-sky-50 transition-colors">
                        {copied ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} className="text-sky-500" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-sky-700">Atas Nama:</span>
                    <span className="text-xs font-bold text-sky-900">{BANK_INFO.accountName}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-sky-200/50">
                    <span className="text-xs text-sky-700">Jumlah Transfer:</span>
                    <span className="text-sm font-bold text-accent">{formatRupiah(order.total_amount)}</span>
                  </div>
                </div>

                {/* Upload Section */}
                <div className="space-y-3 pt-2">
                  <p className="text-[11px] font-bold text-sky-900">Unggah Bukti Transfer:</p>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileSelect}
                    className="hidden"
                  />

                  {uploadPreview ? (
                    <div className="space-y-3">
                      <div className="relative rounded-apple-md overflow-hidden border border-sky-200 shadow-sm">
                        <img src={uploadPreview} alt="Preview bukti transfer" className="w-full max-h-48 object-contain bg-white" />
                        <button
                          type="button"
                          onClick={() => { setUploadFile(null); setUploadPreview(null); }}
                          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center text-white transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={handleUpload}
                        disabled={uploading}
                        className="btn-primary w-full justify-center !py-3 !text-xs gap-2 shadow-md disabled:opacity-60"
                      >
                        {uploading ? (
                          <><Loader2 size={14} className="animate-spin" /> Mengunggah...</>
                        ) : (
                          <><Upload size={14} /> Kirim Bukti Transfer</>
                        )}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-sky-300/80 rounded-apple-md p-6 flex flex-col items-center justify-center gap-2 hover:bg-sky-50/50 hover:border-sky-400 transition-all cursor-pointer group"
                    >
                      <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center group-hover:bg-sky-200 transition-colors">
                        <ImageIcon size={18} className="text-sky-600" />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-semibold text-sky-800">Pilih Foto Bukti Transfer</p>
                        <p className="text-[10px] text-sky-500 mt-0.5">JPG, PNG, atau WebP · Maks. 5MB</p>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Awaiting Verification Status */}
            {showProofUploaded && (
              <div className="bg-violet-50/80 rounded-apple-lg border border-violet-200/60 p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center">
                    <ShieldCheck size={16} className="text-violet-700" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-violet-900">Menunggu Verifikasi Admin</p>
                    <p className="text-[10px] text-violet-600">Bukti transfer sudah diterima</p>
                  </div>
                </div>

                {proofImageUrl && (
                  <div className="rounded-apple-md overflow-hidden border border-violet-200 shadow-sm">
                    <img src={proofImageUrl} alt="Bukti transfer" className="w-full max-h-48 object-contain bg-white" />
                  </div>
                )}

                <p className="text-[11px] text-violet-700 leading-relaxed">
                  Admin kami sedang memeriksa bukti pembayaran Anda. Proses verifikasi biasanya memakan waktu 1×24 jam kerja. Anda akan mendapat notifikasi setelah pembayaran dikonfirmasi.
                </p>
              </div>
            )}

            {/* Payment Summary card */}
            <div className="bg-white rounded-apple-lg border border-hairline-soft p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-ink uppercase tracking-wider border-b border-hairline-soft pb-2.5 flex items-center gap-1.5">
                <Landmark size={14} className="text-accent" />
                Rincian Biaya & Tagihan
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink-muted48">Total Layanan:</span>
                  <span className="font-semibold text-ink">
                    {formatRupiah(order.order_items?.reduce((s,i) => s + i.subtotal, 0) || 0)}
                  </span>
                </div>
                <div className="flex justify-between border-b border-hairline-soft/80 pb-2">
                  <span className="text-ink-muted48">Biaya Pengiriman:</span>
                  <span className="text-emerald-600 font-semibold">Gratis</span>
                </div>

                <div className="flex justify-between pt-1">
                  <span className="text-ink font-semibold">Total Tagihan:</span>
                  <span className="text-sm font-bold text-accent">{formatRupiah(order.total_amount)}</span>
                </div>
                
                <div className="flex justify-between pt-1">
                  <span className="text-ink-muted48">Metode Pembayaran:</span>
                  <span className="text-xs font-medium text-ink">Transfer Bank (BCA)</span>
                </div>

                {(() => {
                  const itemsSubtotal = order.order_items?.reduce((s, i) => s + i.subtotal, 0) || 0;
                  if (order.total_amount < itemsSubtotal) {
                    const remainingBalance = itemsSubtotal - order.total_amount;
                    return (
                      <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded text-[10px] text-amber-800 leading-relaxed mt-2.5">
                        **Skema Down Payment (DP)**: Anda baru membayar sebagian biaya ibadah (DP Qurban + Full Aqiqah). Sisa pelunasan sebesar **{formatRupiah(remainingBalance)}** wajib dilunasi selambat-lambatnya **H-3 pelaksanaan**.
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            </div>

            {/* Contact Metadata */}
            <div className="bg-white rounded-apple-lg border border-hairline-soft p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-ink uppercase tracking-wider border-b border-hairline-soft pb-2.5 flex items-center gap-1.5">
                <MapPin size={14} className="text-accent" />
                Detail Penerima & Kontak
              </h3>
              <div className="space-y-3 text-xs leading-relaxed">
                <div className="flex items-start gap-2.5">
                  <UserIcon size={13} className="text-ink-muted48 mt-0.5" />
                  <div>
                    <p className="text-[10px] text-ink-muted48">Nama Pemesan:</p>
                    <p className="font-semibold text-ink">{order.shipping_name || '-'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone size={13} className="text-ink-muted48 mt-0.5" />
                  <div>
                    <p className="text-[10px] text-ink-muted48">No. WhatsApp:</p>
                    <p className="font-semibold text-ink">{order.shipping_phone || '-'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin size={13} className="text-ink-muted48 mt-0.5" />
                  <div>
                    <p className="text-[10px] text-ink-muted48">Alamat Pengiriman:</p>
                    <p className="font-semibold text-ink">{order.shipping_address || '-'}</p>
                    <p className="text-ink-muted48 text-[11px]">{order.shipping_city}</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </motion.div>


    </div>
  );
}
