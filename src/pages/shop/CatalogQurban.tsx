import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, ChevronDown, Eye, Scale, Tag, Loader2, AlertCircle, Check } from 'lucide-react';
import { fetchProducts, type Product } from '../../lib/products';
import { useCart } from '../../contexts/CartContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const categories = ['Semua', 'Sapi', 'Kambing', 'Domba'];

function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
}

function isSupremeProduct(animal: Product): boolean {
  return animal.price === 0 || animal.code.includes('SUP-800') || animal.code.endsWith('-SLT') || (animal.category === 'Sapi' && animal.price > 50000000);
}

export function CatalogQurban() {
  const [searchQuery, setSearchQuery] = useState('');
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'weight-asc' | 'weight-desc'>('price-asc');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<Product | null>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  // States for guided booking workflow
  const [bookingStep, setBookingStep] = useState(0); // 0: Animal Info, 1: Configuration, 2: Review
  const [shohibulName, setShohibulName] = useState('');
  const [qurbanType, setQurbanType] = useState<'personal' | 'patungan'>('personal');
  const [distribution, setDistribution] = useState<'Salurkan ke Desa Tertinggal' | 'Ambil Sendiri di Peternakan' | 'Kirim Hewan Utuh ke Rumah'>('Salurkan ke Desa Tertinggal');
  const [documentation, setDocumentation] = useState(true);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const handleCloseModal = () => {
    setSelectedAnimal(null);
    setBookingStep(0);
    setShohibulName('');
    setQurbanType('personal');
    setDistribution('Salurkan ke Desa Tertinggal');
    setDocumentation(true);
    setNotes('');
    setFormError('');
  };

  // Fetch from Supabase
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useDocumentTitle('Katalog Hewan Qurban');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError('');

    // Timeout handler to prevent infinite loading (15s)
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const data = await fetchProducts({ type: 'Qurban' });
      setProducts(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('Koneksi timeout. Periksa internet Anda dan coba lagi.');
      } else {
        setError('Gagal memuat data produk. Silakan coba lagi.');
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  const filteredAnimals = useMemo(() => {
    let result = [...products];

    // Category filter
    if (selectedCategory !== 'Semua') {
      result = result.filter((a) => a.category === selectedCategory);
    }

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.code.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'price-asc': return a.price - b.price;
        case 'price-desc': return b.price - a.price;
        case 'weight-asc': return a.weight - b.weight;
        case 'weight-desc': return b.weight - a.weight;
        default: return 0;
      }
    });

    return result;
  }, [products, searchQuery, selectedCategory, sortBy]);

  return (
    <div>
      {/* ─── PAGE HEADER ─── */}
      <div className="bg-white border-b border-hairline-soft">
        <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center"
          >
            <span className="section-badge !mb-3 mx-auto">Qurban</span>
            <h1
              className="text-ink mb-3"
              style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.02em' }}
            >
              Katalog Hewan Qurban
            </h1>
            <p className="text-ink-muted48 text-base max-w-xl mx-auto">
              Pilih hewan qurban terbaik dari peternakan Garuda Farm. Setiap hewan telah diperiksa kesehatan dan kelayakannya.
            </p>
          </motion.div>
        </div>
      </div>

      {/* ─── FILTERS & SEARCH BAR ─── */}
      <div className="sticky top-16 z-30 bg-canvas-parchment/80 backdrop-blur-xl border-b border-hairline-soft">
        <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted48" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berdasarkan kode atau jenis..."
                className="w-full pl-11 pr-4 py-2.5 rounded-pill bg-white border border-hairline text-sm text-ink placeholder:text-ink-muted48/50 focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
              />
            </div>

            {/* Category chips (desktop) */}
            <div className="hidden md:flex items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-pill text-sm font-medium transition-all duration-200 ${selectedCategory === cat
                    ? 'bg-accent text-white'
                    : 'bg-white text-ink-muted80 border border-hairline hover:border-accent/30'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="appearance-none pl-4 pr-10 py-2.5 rounded-pill bg-white border border-hairline text-sm text-ink cursor-pointer focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none"
              >
                <option value="price-asc">Harga: Rendah → Tinggi</option>
                <option value="price-desc">Harga: Tinggi → Rendah</option>
                <option value="weight-asc">Berat: Rendah → Tinggi</option>
                <option value="weight-desc">Berat: Tinggi → Rendah</option>
              </select>
              <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-muted48 pointer-events-none" />
            </div>

            {/* Mobile filter toggle */}
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden flex items-center justify-center gap-2 px-4 py-2.5 rounded-pill bg-white border border-hairline text-sm text-ink"
            >
              <Filter size={14} />
              Filter
            </button>
          </div>

          {/* Mobile category filter */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden overflow-hidden"
              >
                <div className="flex flex-wrap gap-2 pt-3">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => { setSelectedCategory(cat); setShowFilters(false); }}
                      className={`px-4 py-2 rounded-pill text-sm font-medium transition-all ${selectedCategory === cat
                        ? 'bg-accent text-white'
                        : 'bg-white text-ink-muted80 border border-hairline'
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results count */}
          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-ink-muted48">
              Menampilkan <span className="font-semibold text-ink">{filteredAnimals.length}</span> hewan
            </p>
            {selectedCategory !== 'Semua' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('Semua')}
                className="text-xs text-accent hover:text-accent-hover flex items-center gap-1 transition-colors"
              >
                <X size={12} /> Reset filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─── PRODUCT GRID ─── */}
      <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Loading state */}
        {loading && (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
              <Loader2 size={24} className="text-accent animate-spin" />
            </div>
            <h3 className="text-lg font-semibold text-ink mb-2">Memuat Katalog</h3>
            <p className="text-sm text-ink-muted48">Mohon tunggu sebentar...</p>
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={24} className="text-accent" />
            </div>
            <h3 className="text-lg font-semibold text-ink mb-2">Terjadi Kesalahan</h3>
            <p className="text-sm text-ink-muted48 mb-4">{error}</p>
            <button
              type="button"
              onClick={loadProducts}
              className="btn-primary !py-2 !px-6 !text-sm"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredAnimals.length === 0 && (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
              <Search size={24} className="text-accent" />
            </div>
            <h3 className="text-lg font-semibold text-ink mb-2">Tidak ada hasil</h3>
            <p className="text-sm text-ink-muted48">Coba ubah filter atau kata kunci pencarian Anda.</p>
          </div>
        )}

        {/* Product cards */}
        {!loading && !error && filteredAnimals.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredAnimals.map((animal, i) => (
              <motion.div
                key={animal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <div
                  className="group bg-white rounded-apple-lg border border-hairline-soft overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer"
                  onClick={() => setSelectedAnimal(animal)}
                >
                  {/* Image */}
                  <div className="relative aspect-square overflow-hidden bg-canvas-parchment">
                    <img
                      src={animal.image_url}
                      alt={animal.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Status badge */}
                    <div className="absolute top-3 left-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-pill text-xs font-semibold ${animal.status === 'Tersedia'
                          ? 'bg-green-500/90 text-white'
                          : 'bg-orange-500/90 text-white'
                          }`}
                      >
                        {animal.status}
                      </span>
                    </div>
                    {/* Category */}
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-pill bg-black/50 text-white text-xs font-medium backdrop-blur-sm">
                        {animal.category}
                      </span>
                    </div>
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-pill bg-white/90 text-ink text-sm font-medium shadow-lg backdrop-blur-sm">
                          <Eye size={14} /> Lihat Detail
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">{animal.name}</h3>
                        <p className="text-xs text-ink-muted48 mt-0.5">{animal.code}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mb-3">
                      <span className="inline-flex items-center gap-1 text-xs text-ink-muted48">
                        <Scale size={12} /> {animal.weight} kg
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-ink-muted48">
                        <Tag size={12} /> {animal.category}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-base font-semibold text-accent">
                        {isSupremeProduct(animal) ? 'Hubungi admin' : formatRupiah(animal.price)}
                      </p>
                      {animal.stock > 0 && (
                        <span className="text-xs text-ink-muted48">
                          Stok: {animal.stock}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* ─── DETAIL MODAL ─── */}
      <AnimatePresence>
        {selectedAnimal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={handleCloseModal}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.25 }}
                className="relative w-full max-w-lg bg-white rounded-apple-lg shadow-2xl overflow-hidden max-h-[95vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Close */}
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors"
                >
                  <X size={16} className="text-ink" />
                </button>

                {/* Stepper Header (Only shown on Step 1 and 2) */}
                {bookingStep > 0 && (
                  <div className="px-6 pt-6 pb-4 border-b border-hairline-soft bg-canvas-parchment/30">
                    <div className="flex items-center justify-between text-xs font-semibold text-ink-muted48 mb-2 pr-10">
                      <span className="uppercase tracking-wider">LANGKAH {bookingStep + 1} DARI 3</span>
                      <span className="text-accent">{bookingStep === 1 ? 'Data Qurban' : 'Review'}</span>
                    </div>
                    <div className="w-full h-1.5 bg-hairline rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent transition-all duration-300"
                        style={{ width: `${((bookingStep + 1) / 3) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Scrollable Step Content Container */}
                <div className="flex-1 overflow-y-auto">
                  {/* ─── STEP 0: ANIMAL DETAIL ─── */}
                  {bookingStep === 0 && (
                    <div>
                      {/* Image */}
                      <div
                        className="aspect-video bg-canvas-parchment overflow-hidden cursor-zoom-in relative group"
                        onClick={() => setZoomedImage(selectedAnimal.image_url)}
                      >
                        <img
                          src={selectedAnimal.image_url}
                          alt={selectedAnimal.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center pointer-events-none">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 p-3 rounded-full text-white backdrop-blur-sm shadow-lg">
                            <Search size={20} />
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6 sm:p-8">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h2 className="text-xl font-semibold text-ink">{selectedAnimal.name}</h2>
                            <p className="text-sm text-ink-muted48 mt-1">{selectedAnimal.code}</p>
                          </div>
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-pill text-xs font-semibold ${selectedAnimal.status === 'Tersedia'
                              ? 'bg-green-500/10 text-green-600'
                              : 'bg-orange-500/10 text-orange-600'
                              }`}
                          >
                            {selectedAnimal.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-6">
                          <div className="bg-canvas-parchment rounded-apple-sm p-3">
                            <p className="text-xs text-ink-muted48 mb-1">Berat</p>
                            <p className="text-base font-semibold text-ink">{selectedAnimal.weight} kg</p>
                          </div>
                          <div className="bg-canvas-parchment rounded-apple-sm p-3">
                            <p className="text-xs text-ink-muted48 mb-1">Kategori</p>
                            <p className="text-base font-semibold text-ink">{selectedAnimal.category}</p>
                          </div>
                          <div className="bg-canvas-parchment rounded-apple-sm p-3">
                            <p className="text-xs text-ink-muted48 mb-1">Stok</p>
                            <p className="text-base font-semibold text-ink">{selectedAnimal.stock}</p>
                          </div>
                        </div>

                        {selectedAnimal.description && (
                          <div className="mb-6">
                            <p className="text-sm text-ink-muted80 leading-relaxed">{selectedAnimal.description}</p>
                          </div>
                        )}

                        <div className="border-t border-hairline-soft pt-4 mb-6">
                          <p className="text-xs text-ink-muted48 mb-1">Harga</p>
                          <p className="text-2xl font-semibold text-accent">
                            {isSupremeProduct(selectedAnimal) ? 'Hubungi admin' : formatRupiah(selectedAnimal.price)}
                          </p>
                          <p className="text-xs text-ink-muted48 mt-1">
                            *Harga final disesuaikan berdasarkan bobot panen
                          </p>
                        </div>

                        <div className="flex gap-3">
                          {isSupremeProduct(selectedAnimal) ? (
                            <a
                              href={`https://wa.me/6281398208411?text=${encodeURIComponent(`Halo Garuda Farm, saya tertarik dengan ${selectedAnimal.name} (Code: ${selectedAnimal.code}).`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-primary flex-1 justify-center items-center text-center !py-3 !text-sm gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white border-none flex"
                            >
                              Hubungi Admin via WhatsApp
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled={selectedAnimal.status !== 'Tersedia'}
                              onClick={() => setBookingStep(1)}
                              className="btn-primary flex-1 justify-center !py-3 !text-sm gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Booking Hewan Qurban
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ─── STEP 1: QURBAN CONFIGURATION FORM ─── */}
                  {bookingStep === 1 && (
                    <div className="p-6 sm:p-8">
                      <h3 className="text-lg font-semibold text-ink mb-1">Data Qurban</h3>
                      <p className="text-xs text-ink-muted48 mb-6">Silakan lengkapi data shohibul qurban sesuai ketentuan syariat.</p>

                      {formError && (
                        <div className="mb-5 p-3 rounded-apple-md bg-accent/5 border border-accent/15 text-accent text-xs">
                          {formError}
                        </div>
                      )}

                      <div className="space-y-5">
                        {/* Name of Shohibul Qurban */}
                        <div>
                          <label htmlFor="shohibul-name" className="block text-xs font-semibold text-ink mb-2">
                            NAMA SHOHIBUL QURBAN (1 ORANG) *
                          </label>
                          <input
                            id="shohibul-name"
                            type="text"
                            value={shohibulName}
                            onChange={(e) => { setShohibulName(e.target.value); setFormError(''); }}
                            placeholder="Nama lengkap shohibul (misal: Ahmad Fauzi bin Hasan)"
                            required
                            className="w-full px-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-sm text-ink placeholder:text-ink-muted48/50 focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                          />
                          <p className="text-[10px] text-ink-muted48 mt-1">Niat penyembelihan akan dibacakan atas nama yang tertera di atas.</p>
                        </div>

                        {/* Distribution Location */}
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-2">
                            OPSI PELAYANAN
                          </label>
                          <div className="space-y-2">
                            <button
                              type="button"
                              onClick={() => setDistribution('Salurkan ke Desa Tertinggal')}
                              className={`w-full p-4 rounded-apple-md border text-left transition-all ${distribution === 'Salurkan ke Desa Tertinggal'
                                  ? 'bg-accent/5 border-accent text-ink font-medium'
                                  : 'bg-canvas-parchment border-transparent text-ink-muted80 hover:bg-black/[0.04]'
                                }`}
                            >
                              <p className="text-sm">Salurkan ke Desa Tertinggal (Rekomendasi)</p>
                              <p className="text-[10px] text-ink-muted48 mt-0.5 font-normal">Disalurkan langsung ke daerah krisis daging binaan Garuda Farm.</p>
                            </button>
                            <button
                              type="button"
                              onClick={() => { setDistribution('Ambil Sendiri di Peternakan'); setDocumentation(false); }}
                              className={`w-full p-4 rounded-apple-md border text-left transition-all ${distribution === 'Ambil Sendiri di Peternakan'
                                  ? 'bg-accent/5 border-accent text-ink font-medium'
                                  : 'bg-canvas-parchment border-transparent text-ink-muted80 hover:bg-black/[0.04]'
                                }`}
                            >
                              <p className="text-sm">Ambil Sendiri di Peternakan</p>
                              <p className="text-[10px] text-ink-muted48 mt-0.5 font-normal">Pembeli mengambil langsung hewan qurban di peternakan Garuda Farm.</p>
                            </button>
                            <button
                              type="button"
                              onClick={() => { setDistribution('Kirim Hewan Utuh ke Rumah'); setDocumentation(false); }}
                              className={`w-full p-4 rounded-apple-md border text-left transition-all ${distribution === 'Kirim Hewan Utuh ke Rumah'
                                  ? 'bg-accent/5 border-accent text-ink font-medium'
                                  : 'bg-canvas-parchment border-transparent text-ink-muted80 hover:bg-black/[0.04]'
                                }`}
                            >
                              <p className="text-sm">Kirim Hewan Utuh ke Rumah</p>
                              <p className="text-[10px] text-ink-muted48 mt-0.5 font-normal">Hewan qurban akan dikirimkan hidup-hidup ke alamat rumah Anda.</p>
                            </button>
                          </div>
                        </div>

                        {/* Documentation Checkbox */}
                        {distribution === 'Salurkan ke Desa Tertinggal' && (
                          <label className="flex items-start gap-3 p-4 bg-canvas-parchment rounded-apple-md cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={documentation}
                              onChange={(e) => setDocumentation(e.target.checked)}
                              className="mt-1 h-4 w-4 rounded border-hairline text-accent focus:ring-accent/15 cursor-pointer"
                            />
                            <div>
                              <p className="text-xs font-semibold text-ink">Minta Dokumentasi Lengkap</p>
                              <p className="text-[10px] text-ink-muted48 mt-0.5 leading-normal">Kami kirimkan dokumentasi foto hewan hidup, video penyembelihan, dan foto distribusi daging qurban via WhatsApp.</p>
                            </div>
                          </label>
                        )}


                      </div>

                      <div className="flex gap-3 mt-8 pt-6 border-t border-hairline-soft">
                        <button
                          type="button"
                          onClick={() => setBookingStep(0)}
                          className="btn-secondary flex-1 justify-center !py-3 !text-sm"
                        >
                          Kembali
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!shohibulName.trim()) {
                              setFormError('Nama shohibul qurban harus diisi.');
                              return;
                            }
                            setBookingStep(2);
                          }}
                          className="btn-primary flex-1 justify-center !py-3 !text-sm"
                        >
                          Lanjut ke Review
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ─── STEP 2: REVIEW & AKAD ─── */}
                  {bookingStep === 2 && (
                    <div className="p-6 sm:p-8">
                      <h3 className="text-lg font-semibold text-ink mb-1">Tinjauan Qurban</h3>
                      <p className="text-xs text-ink-muted48 mb-6">Harap periksa kembali detail pesanan qurban Anda sebelum mengonfirmasi.</p>

                      {/* Order summary details */}
                      <div className="bg-canvas-parchment rounded-apple-lg border border-hairline-soft p-5 space-y-4 mb-6">
                        <div className="flex justify-between text-xs pb-3 border-b border-hairline">
                          <span className="text-ink-muted48 font-medium">Hewan Qurban</span>
                          <span className="text-ink font-semibold text-right">{selectedAnimal.name} ({selectedAnimal.code})</span>
                        </div>
                        <div className="flex justify-between text-xs pb-3 border-b border-hairline">
                          <span className="text-ink-muted48 font-medium">Bobot Hewan</span>
                          <span className="text-ink font-semibold text-right">{selectedAnimal.weight} kg</span>
                        </div>
                        <div className="flex justify-between text-xs pb-3 border-b border-hairline">
                          <span className="text-ink-muted48 font-medium">Nama Shohibul</span>
                          <span className="text-ink font-semibold text-right">{shohibulName} ({qurbanType === 'personal' ? 'Personal' : 'Patungan 1/7'})</span>
                        </div>
                        <div className="flex justify-between text-xs pb-3 border-b border-hairline">
                          <span className="text-ink-muted48 font-medium">Lokasi Distribusi</span>
                          <span className="text-ink font-semibold text-right">{distribution}</span>
                        </div>
                        <div className="flex justify-between text-xs pb-3 border-b border-hairline">
                          <span className="text-ink-muted48 font-medium">Opsi Dokumentasi</span>
                          <span className="text-ink font-semibold text-right">{documentation ? 'Foto & Video (Aktif)' : 'Tidak Memerlukan'}</span>
                        </div>
                        {notes && (
                          <div className="flex flex-col text-xs pb-3 border-b border-hairline gap-1">
                            <span className="text-ink-muted48 font-medium">Doa & Niat Khusus</span>
                            <span className="text-ink italic text-left bg-white rounded p-2.5 border border-hairline-soft">"{notes}"</span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm pt-2">
                          <span className="text-ink font-bold">Harga Hewan</span>
                          <span className="text-accent font-bold">{formatRupiah(selectedAnimal.price)}</span>
                        </div>
                      </div>



                      <div className="flex gap-3 pt-6 border-t border-hairline-soft">
                        <button
                          type="button"
                          disabled={justAdded === selectedAnimal.id}
                          onClick={() => setBookingStep(1)}
                          className="btn-secondary flex-1 justify-center !py-3 !text-sm disabled:opacity-50"
                        >
                          Kembali
                        </button>
                        <button
                          type="button"
                          disabled={justAdded === selectedAnimal.id}
                          onClick={() => {
                            addItem({
                              productId: selectedAnimal.id,
                              type: 'qurban',
                              name: selectedAnimal.name,
                              code: selectedAnimal.code,
                              category: selectedAnimal.category,
                              weight: selectedAnimal.weight,
                              price: selectedAnimal.price,
                              quantity: 1,
                              imageUrl: selectedAnimal.image_url,
                              qurbanConfig: {
                                shohibulName,
                                type: qurbanType,
                                distribution,
                                documentation,
                                notes: notes || undefined,
                              },
                            });
                            setJustAdded(selectedAnimal.id);
                            setTimeout(() => {
                              setJustAdded(null);
                              handleCloseModal();
                            }, 1500);
                          }}
                          className="btn-primary flex-1 justify-center !py-3 !text-sm gap-2"
                        >
                          {justAdded === selectedAnimal.id ? (
                            <><Check size={16} /> Booking Berhasil!</>
                          ) : (
                            <>Konfirmasi Booking</>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ─── FULLSCREEN IMAGE OVERLAY ─── */}
      <AnimatePresence>
        {zoomedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedImage(null)}
            className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
          >
            <button
              onClick={() => setZoomedImage(null)}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors text-white"
            >
              <X size={20} />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              src={zoomedImage}
              alt="Zoomed"
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
