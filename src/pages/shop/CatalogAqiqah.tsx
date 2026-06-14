import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Star, Info, X, ShoppingCart, Calendar, Clock, User, Sparkles, ChevronRight, ChevronLeft, Heart } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { fetchAqiqahPackages, fetchCookingTypes, fetchAddOns, fetchAqiqahSettings, AqiqahPackage, CookingType, AddOn, AqiqahSettings } from '../../lib/aqiqah';

/* ─── DATA INTERFACES & FALLBACKS ─── */

interface Paket {
  tier: string;
  box: number;
  hargaBiasa: number;
  hargaKebuli: number;
  packageId?: string;
  description?: string;
  badge?: string;
  menu_items?: any[];
}

interface GenderPackage {
  label: string;
  desc: string;
  note: string;
  pakets: Paket[];
}

const inklusiBiasa = ['Nasi Putih', 'Gulai / Sop', 'Semur / Sate', 'Tumisan', 'Kerupuk', 'Sendok', 'Tisu'];
const inklusiKebuli = ['Nasi Kebuli', 'Kambing Bakar', 'Rica-Rica Jeroan', 'Acar', 'Emping / Kerupuk', 'Sendok', 'Tisu'];
const inklusiFasilitas = [
  'Dokumentasi Penyembelihan',
  'Sertifikat dengan Frame',
  'Souvenir Domba',
  'Goodie Bag',
  'Plastik Satuan',
  'Kartu Ucapan',
];

function formatRp(n: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}

const getMinDateString = (minDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + minDays);
  return d.toISOString().split('T')[0];
};

type NasiType = 'biasa' | 'kebuli';

export function CatalogAqiqah() {
  const [activeGender, setActiveGender] = useState(0);
  const [nasiType, setNasiType] = useState<NasiType>('biasa');

  // Dynamic database states
  const [packages, setPackages] = useState<AqiqahPackage[]>([]);
  const [cookingTypes, setCookingTypes] = useState<CookingType[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [settings, setSettings] = useState<AqiqahSettings | null>(null);

  useEffect(() => {
    async function loadCatalogData() {
      try {
        const [pkgs, cooks, ads, sets] = await Promise.all([
          fetchAqiqahPackages(),
          fetchCookingTypes(),
          fetchAddOns(),
          fetchAqiqahSettings()
        ]);
        // Filter active packages and dynamic list
        setPackages((pkgs || []).filter(p => p.is_active));
        setCookingTypes((cooks || []).filter(c => c.is_active));
        setAddOns((ads || []).filter(a => a.is_active));
        setSettings(sets);
      } catch (error) {
        console.error('Failed to load dynamic aqiqah catalog:', error);
      }
    }
    loadCatalogData();
  }, []);

  // Reconstruct genderPackages dynamically from loaded database tables
  const genderPackages = useMemo<GenderPackage[]>(() => {
    if (packages.length === 0) {
      // Elegant resilient brochure fallback while loading or if DB is blank
      return [
        {
          label: 'Paket 1 Ekor Betina',
          desc: 'Untuk aqiqah anak perempuan (1 ekor kambing/domba)',
          note: 'Cocok untuk aqiqah anak perempuan',
          pakets: [
            { tier: 'Hemat', box: 50, hargaBiasa: 2400000, hargaKebuli: 2800000 },
            { tier: 'Spesial', box: 75, hargaBiasa: 3400000, hargaKebuli: 3800000 },
            { tier: 'Istimewa', box: 100, hargaBiasa: 4400000, hargaKebuli: 4800000 },
          ],
        },
        {
          label: 'Paket 1 Ekor Jantan',
          desc: 'Untuk aqiqah anak laki-laki (1 ekor kambing/domba)',
          note: 'Untuk anak laki-laki, harga paket dikalikan 2',
          pakets: [
            { tier: 'Hemat', box: 50, hargaBiasa: 3000000, hargaKebuli: 3400000 },
            { tier: 'Spesial', box: 75, hargaBiasa: 4000000, hargaKebuli: 4400000 },
            { tier: 'Istimewa', box: 100, hargaBiasa: 5000000, hargaKebuli: 5400000 },
          ],
        },
      ];
    }

    const betinaVariantList = packages.map((pkg) => {
      const betinaVar = pkg.variants?.find((v) => v.type === 'betina');
      const basePrice = betinaVar ? Number(betinaVar.price) : pkg.base_price;
      const biasaAdjust = cookingTypes.find((c) => c.name.toLowerCase().includes('biasa'))?.price_adjustment ?? 0;
      const kebuliAdjust = cookingTypes.find((c) => c.name.toLowerCase().includes('kebuli'))?.price_adjustment ?? 400000;

      return {
        tier: pkg.name,
        box: pkg.box_count,
        hargaBiasa: basePrice + Number(biasaAdjust),
        hargaKebuli: basePrice + Number(kebuliAdjust),
        packageId: pkg.id,
        description: pkg.description,
        badge: pkg.badge,
        menu_items: pkg.menu_items
      };
    });

    const jantanVariantList = packages.map((pkg) => {
      const jantanVar = pkg.variants?.find((v) => v.type === 'jantan');
      const basePrice = jantanVar ? Number(jantanVar.price) : pkg.base_price * 1.25;
      const biasaAdjust = cookingTypes.find((c) => c.name.toLowerCase().includes('biasa'))?.price_adjustment ?? 0;
      const kebuliAdjust = cookingTypes.find((c) => c.name.toLowerCase().includes('kebuli'))?.price_adjustment ?? 400000;

      return {
        tier: pkg.name,
        box: pkg.box_count,
        hargaBiasa: basePrice + Number(biasaAdjust),
        hargaKebuli: basePrice + Number(kebuliAdjust),
        packageId: pkg.id,
        description: pkg.description,
        badge: pkg.badge,
        menu_items: pkg.menu_items
      };
    });

    return [
      {
        label: 'Paket 1 Ekor Betina',
        desc: 'Untuk aqiqah anak perempuan (1 ekor kambing/domba)',
        note: settings?.info_note || 'Cocok untuk aqiqah anak perempuan',
        pakets: betinaVariantList,
      },
      {
        label: 'Paket 1 Ekor Jantan',
        desc: 'Untuk aqiqah anak laki-laki (1 ekor kambing/domba)',
        note: settings?.male_multiplier_note || 'Untuk anak laki-laki, harga paket dikalikan 2',
        pakets: jantanVariantList,
      },
    ];
  }, [packages, cookingTypes, settings]);

  // Reconstruct tambahanMenu dynamically from loaded database addons
  const tambahanMenu = useMemo(() => {
    if (addOns.length === 0) {
      return [
        { item: 'Buah', harga: 5000 },
        { item: 'Pudding / Dessert Box', harga: 5000 },
        { item: 'Sambal Goreng Kentang', harga: 7000 },
        { item: 'Telur Balado', harga: 7000 },
        { item: 'Ayam Goreng / Balado / Kecap', harga: 10000 },
      ];
    }
    return addOns.map((ad) => ({
      item: ad.name,
      harga: Number(ad.price),
    }));
  }, [addOns]);

  const [selectedPaket, setSelectedPaket] = useState<{
    gender: GenderPackage;
    paket: Paket;
    nasi: NasiType;
  } | null>(null);
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  // States for guided Aqiqah booking wizard
  const [aqiqahStep, setAqiqahStep] = useState(0); // 0: Tier/Nasi info, 1: Child details, 2: Add-ons, 3: Review & Akad
  const [childName, setChildName] = useState('');
  const [childGender, setChildGender] = useState<'Laki-laki' | 'Perempuan'>('Perempuan');
  const [parentsName, setParentsName] = useState('');
  const [aqiqahDate, setAqiqahDate] = useState('');
  const [shippingTime, setShippingTime] = useState('');
  const [addonQuantities, setAddonQuantities] = useState<Record<string, number>>({});
  const [akadChecked, setAkadChecked] = useState(false);
  const [formError, setFormError] = useState('');

  const pkg = genderPackages[activeGender];


  const handleOpenConfigurator = (p: Paket) => {
    setSelectedPaket({
      gender: pkg,
      paket: p,
      nasi: nasiType,
    });
    setAqiqahStep(0);
    setChildName('');
    setChildGender(activeGender === 0 ? 'Perempuan' : 'Laki-laki');
    setParentsName('');
    setAqiqahDate('');
    setShippingTime('');
    setAkadChecked(false);
    
    // Reset add-on quantities to 0
    const initialAddons: Record<string, number> = {};
    tambahanMenu.forEach((addon) => {
      initialAddons[addon.item] = 0;
    });
    setAddonQuantities(initialAddons);
    setFormError('');
  };

  const handleCloseAqiqahModal = () => {
    setSelectedPaket(null);
    setAqiqahStep(0);
    setChildName('');
    setParentsName('');
    setAqiqahDate('');
    setShippingTime('');
    setAkadChecked(false);
    setAddonQuantities({});
    setFormError('');
  };

  useDocumentTitle('Katalog Aqiqah');

  return (
    <div>
      {/* ─── HEADER ─── */}
      <div className="bg-white border-b border-hairline-soft">
        <div className="max-w-grid mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center"
          >
            <span className="section-badge !mb-3 mx-auto">Aqiqah</span>
            <h1
              className="text-ink mb-3"
              style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.02em' }}
            >
              Aqiqah Pilihan Ayah Bunda
            </h1>
            <p className="text-ink-muted48 text-base max-w-xl mx-auto">
              Paket aqiqah lengkap termasuk penyembelihan, pengolahan nasi box, sertifikat, dan souvenir.
            </p>
          </motion.div>
        </div>
      </div>

      {/* ─── GENDER TOGGLE ─── */}
      <div className="sticky top-16 z-30 bg-white/90 backdrop-blur-xl border-b border-hairline-soft">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Gender tabs */}
            <div className="flex bg-canvas-parchment rounded-pill p-1 flex-1">
              {genderPackages.map((g, i) => (
                <button
                  key={g.label}
                  type="button"
                  onClick={() => setActiveGender(i)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-pill text-sm font-medium transition-all duration-200 ${
                    activeGender === i ? 'bg-accent text-white shadow-sm' : 'text-ink-muted80 hover:text-ink'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            {/* Nasi type tabs */}
            <div className="flex bg-canvas-parchment rounded-pill p-1 sm:w-auto">
              {(['biasa', 'kebuli'] as NasiType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setNasiType(t)}
                  className={`flex-1 sm:flex-none px-5 py-2.5 rounded-pill text-sm font-medium transition-all duration-200 ${
                    nasiType === t ? 'bg-ink text-white shadow-sm' : 'text-ink-muted80 hover:text-ink'
                  }`}
                >
                  {t === 'biasa' ? 'Nasi Biasa' : 'Nasi Kebuli'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ─── PRICING CARDS ─── */}
      <section className="py-12 sm:py-16 bg-canvas-parchment">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeGender}-${nasiType}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6"
            >
              {pkg.pakets.map((p, i) => {
                const price = nasiType === 'biasa' ? p.hargaBiasa : p.hargaKebuli;
                const isPopular = i === 1;
                return (
                  <motion.div
                    key={p.tier}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.1 }}
                    className={`relative bg-white rounded-apple-lg overflow-hidden border transition-all duration-300 hover:shadow-lg ${
                      isPopular ? 'border-accent shadow-md ring-1 ring-accent/20' : 'border-hairline-soft'
                    }`}
                  >
                    {isPopular && (
                      <div className="bg-accent text-white text-center py-1.5 text-xs font-semibold tracking-wide">
                        <Star size={12} className="inline mr-1 -mt-0.5" /> PALING POPULER
                      </div>
                    )}
                    <div className="p-6 sm:p-7">
                      {/* Tier name */}
                      <div className="mb-5">
                        <span className={`inline-flex items-center px-3 py-1 rounded-pill text-xs font-semibold ${
                          i === 0 ? 'bg-green-500/10 text-green-600' : i === 1 ? 'bg-accent/10 text-accent' : 'bg-amber-500/10 text-amber-600'
                        }`}>
                          {p.tier}
                        </span>
                      </div>

                      {/* Price */}
                      <div className="mb-1">
                        <span className="text-3xl sm:text-4xl font-semibold text-ink tracking-tight">{formatRp(price)}</span>
                      </div>
                      <p className="text-sm text-ink-muted48 mb-6">
                        {p.box} nasi box · {nasiType === 'biasa' ? 'Nasi Biasa' : 'Nasi Kebuli'}
                      </p>

                      {/* Inclusions */}
                      <div className="space-y-2.5 mb-7">
                        {(p.menu_items && p.menu_items.length > 0
                          ? p.menu_items.map((m: any) => m.name)
                          : (nasiType === 'biasa' ? inklusiBiasa : inklusiKebuli)
                        ).map((item) => (
                          <div key={item} className="flex items-center gap-2.5">
                            <div className="w-4 h-4 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                              <Check size={10} className="text-accent" />
                            </div>
                            <span className="text-sm text-ink-muted80">{item}</span>
                          </div>
                        ))}
                      </div>

                      {/* CTA */}
                      <button
                        type="button"
                        onClick={() => handleOpenConfigurator(p)}
                        className={`w-full py-3 rounded-pill text-sm font-medium transition-all duration-200 ${
                          isPopular
                            ? 'bg-accent text-white hover:bg-accent-hover active:scale-[0.97]'
                            : 'bg-canvas-parchment text-ink hover:bg-black/[0.06] active:scale-[0.97]'
                        }`}
                      >
                        Pilih Paket {p.tier}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {/* Note */}
          <div className="mt-6 flex items-start gap-2.5 bg-accent/5 rounded-apple-md p-4 border border-accent/10">
            <Info size={16} className="text-accent mt-0.5 flex-shrink-0" />
            <p className="text-xs text-ink-muted80 leading-relaxed">
              {settings?.info_note || (
                <>
                  <strong>Untuk anak laki-laki</strong>, harga paket dikalikan 2 (membutuhkan 2 ekor kambing/domba sesuai sunnah).
                  Paket sudah termasuk dokumentasi penyembelihan, sertifikat dengan frame, souvenir domba, goodie bag, plastik satuan, dan kartu ucapan.
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ─── FASILITAS TERMASUK ─── */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="section-badge">Sudah Termasuk</span>
            <h2 className="text-ink mt-4" style={{ fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 600, lineHeight: 1.1 }}>
              Fasilitas dalam Setiap Paket
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {inklusiFasilitas.map((item, i) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
                className="bg-canvas-parchment rounded-apple-md p-4 text-center border border-hairline-soft"
              >
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
                  <Check size={16} className="text-accent" />
                </div>
                <p className="text-xs font-medium text-ink leading-snug">{item}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── MENU COMPARISON ─── */}
      <section className="py-12 sm:py-16 bg-canvas-parchment">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="section-badge">Perbandingan Menu</span>
            <h2 className="text-ink mt-4" style={{ fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 600, lineHeight: 1.1 }}>
              Nasi Biasa vs Nasi Kebuli
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { title: 'Paket Nasi Biasa', items: inklusiBiasa },
              { title: 'Paket Nasi Kebuli', items: inklusiKebuli },
            ].map((menu) => (
              <div key={menu.title} className="bg-white rounded-apple-lg p-6 border border-hairline-soft/40 shadow-sm">
                <h3 className="text-lg font-semibold text-ink mb-4">{menu.title}</h3>
                <div className="space-y-2.5">
                  {menu.items.map((item) => (
                    <div key={item} className="flex items-center gap-2.5">
                      <Check size={14} className="text-accent flex-shrink-0" />
                      <span className="text-sm text-ink-muted80">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* ─── ORDER MODAL ─── */}
      <AnimatePresence>
        {selectedPaket && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={handleCloseAqiqahModal}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.25 }}
                className="relative w-full max-w-xl bg-white rounded-apple-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="p-6 border-b border-hairline-soft flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-ink">Booking Layanan Aqiqah</h2>
                    <p className="text-xs text-ink-muted48 mt-0.5">
                      {selectedPaket.gender.label} · {selectedPaket.paket.tier}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseAqiqahModal}
                    className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors"
                  >
                    <X size={16} className="text-ink" />
                  </button>
                </div>

                {/* Stepper Progress Bar */}
                <div className="flex border-b border-hairline-soft bg-canvas-parchment py-3 px-6 sm:px-8 items-center justify-between">
                  {[
                    { label: 'Paket', step: 0 },
                    { label: 'Data Anak', step: 1 },
                    { label: 'Add-ons', step: 2 },
                    { label: 'Akad', step: 3 }
                  ].map((s, idx) => (
                    <div key={s.label} className="flex items-center flex-1 last:flex-none">
                      <div className="flex items-center gap-2">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                          aqiqahStep === s.step
                            ? 'bg-accent text-white shadow-sm ring-4 ring-accent/15'
                            : aqiqahStep > s.step
                              ? 'bg-green-500 text-white'
                              : 'bg-black/5 text-ink-muted48'
                        }`}>
                          {aqiqahStep > s.step ? <Check size={12} /> : s.step + 1}
                        </span>
                        <span className={`text-xs font-medium hidden sm:inline ${
                          aqiqahStep === s.step ? 'text-accent font-semibold' : 'text-ink-muted48'
                        }`}>
                          {s.label}
                        </span>
                      </div>
                      {idx < 3 && (
                        <div className={`flex-1 h-0.5 mx-2 sm:mx-4 ${aqiqahStep > s.step ? 'bg-green-500' : 'bg-black/5'}`} />
                      )}
                    </div>
                  ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 sm:p-8">
                  {/* Step 0: Package Info */}
                  {aqiqahStep === 0 && (
                    <div className="space-y-6">
                      <div className="text-center bg-accent/[0.03] rounded-apple-lg border border-accent/10 p-6">
                        <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
                          <Sparkles size={20} className="text-accent" />
                        </div>
                        <h3 className="text-lg font-semibold text-ink">{selectedPaket.gender.label} - {selectedPaket.paket.tier}</h3>
                        <p className="text-sm text-ink-muted48 mt-1">
                          Sajian Istimewa dengan {selectedPaket.paket.box} Nasi Box ({selectedPaket.nasi === 'biasa' ? 'Nasi Biasa' : 'Nasi Kebuli'})
                        </p>
                        <div className="mt-4 text-2xl font-bold text-accent">
                          {formatRp(selectedPaket.nasi === 'biasa' ? selectedPaket.paket.hargaBiasa : selectedPaket.paket.hargaKebuli)}
                        </div>
                        <p className="text-[10px] text-ink-muted48 mt-1">
                          *Sudah termasuk penyembelihan, pengolahan, perlengkapan syariat & sertifikat
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-ink uppercase tracking-wider mb-3">Fasilitas & Inklusi Utama:</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {(selectedPaket.paket.menu_items && selectedPaket.paket.menu_items.length > 0
                            ? selectedPaket.paket.menu_items.map((m: any) => m.name)
                            : (selectedPaket.nasi === 'biasa' ? inklusiBiasa : inklusiKebuli)
                          )
                            .concat(inklusiFasilitas.slice(0, 3))
                            .map((f, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                                  <Check size={10} className="text-green-600" />
                                </div>
                                <span className="text-xs text-ink-muted80">{f}</span>
                              </div>
                            ))}
                        </div>
                      </div>

                      <div className="flex gap-3 pt-6 border-t border-hairline-soft">
                        <button
                          type="button"
                          onClick={handleCloseAqiqahModal}
                          className="btn-secondary flex-1 justify-center !py-3 !text-sm"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => setAqiqahStep(1)}
                          className="btn-primary flex-1 justify-center !py-3 !text-sm gap-1"
                        >
                          Lanjut ke Data Anak <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 1: Child details form */}
                  {aqiqahStep === 1 && (
                    <div className="space-y-5">
                      <div className="border-b border-hairline-soft pb-2">
                        <h3 className="text-sm font-bold text-ink uppercase tracking-wider">Formulir Data Ibadah Aqiqah</h3>
                        <p className="text-xs text-ink-muted48">Lengkapi informasi di bawah ini untuk sertifikat dan doa niat aqiqah.</p>
                      </div>

                      {formError && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-600 text-xs p-3 rounded-apple-md">
                          {formError}
                        </div>
                      )}

                      <div className="space-y-4">
                        {/* Child Name */}
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5 flex items-center gap-1">
                            <User size={12} className="text-ink-muted48" /> Nama Lengkap Anak / Bayi <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={childName}
                            onChange={(e) => {
                              setChildName(e.target.value);
                              if (formError) setFormError('');
                            }}
                            placeholder="Contoh: Muhammad Fazril Al-Ghifari"
                            className="w-full px-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-sm text-ink placeholder:text-ink-muted48/50 focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                          />
                        </div>

                        {/* Child Gender */}
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5 flex items-center gap-1">
                            <Heart size={12} className="text-ink-muted48" /> Jenis Kelamin Anak <span className="text-red-500">*</span>
                          </label>
                          <div className="flex bg-canvas-parchment rounded-apple-md p-1">
                            {(['Laki-laki', 'Perempuan'] as const).map((gender) => (
                              <button
                                key={gender}
                                type="button"
                                onClick={() => setChildGender(gender)}
                                className={`flex-1 py-2 rounded-apple-md text-xs font-medium transition-all ${
                                  childGender === gender
                                    ? 'bg-accent text-white shadow-sm'
                                    : 'text-ink-muted80 hover:text-ink'
                                }`}
                              >
                                {gender}
                              </button>
                            ))}
                          </div>

                        </div>

                        {/* Parents Name */}
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1.5 flex items-center gap-1">
                            <User size={12} className="text-ink-muted48" /> Nama Orang Tua (Ayah & Ibu) <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={parentsName}
                            onChange={(e) => {
                              setParentsName(e.target.value);
                              if (formError) setFormError('');
                            }}
                            placeholder="Contoh: Ayah Roni & Ibu Siti"
                            className="w-full px-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-sm text-ink placeholder:text-ink-muted48/50 focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                          />
                        </div>

                        {/* Delivery/Execution Date & Time */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-ink mb-1.5 flex items-center gap-1">
                              <Calendar size={12} className="text-ink-muted48" /> Tanggal Pelaksanaan <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="date"
                              required
                              min={getMinDateString(settings?.minimum_order_days ?? 2)}
                              value={aqiqahDate}
                              onChange={(e) => {
                                setAqiqahDate(e.target.value);
                                if (formError) setFormError('');
                              }}
                              className="w-full px-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-ink mb-1.5 flex items-center gap-1">
                              <Clock size={12} className="text-ink-muted48" /> Jam Pengiriman Nasi Box <span className="text-red-500">*</span>
                            </label>
                            {settings?.available_delivery_time && settings.available_delivery_time.length > 0 ? (
                              <select
                                required
                                value={shippingTime}
                                onChange={(e) => {
                                  setShippingTime(e.target.value);
                                  if (formError) setFormError('');
                                }}
                                className="w-full px-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                              >
                                <option value="" disabled>Pilih Jam Pengiriman</option>
                                {settings.available_delivery_time.map((time) => (
                                  <option key={time} value={time}>
                                    {time} WIB
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="time"
                                required
                                value={shippingTime}
                                onChange={(e) => {
                                  setShippingTime(e.target.value);
                                  if (formError) setFormError('');
                                }}
                                className="w-full px-4 py-3 rounded-apple-md bg-canvas-parchment border border-transparent text-sm text-ink focus:bg-white focus:border-accent/30 focus:ring-2 focus:ring-accent/10 outline-none transition-all"
                              />
                            )}
                          </div>
                        </div>


                      </div>

                      <div className="flex gap-3 pt-6 border-t border-hairline-soft">
                        <button
                          type="button"
                          onClick={() => setAqiqahStep(0)}
                          className="btn-secondary flex-1 justify-center !py-3 !text-sm gap-1"
                        >
                          <ChevronLeft size={16} /> Kembali
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!childName.trim()) {
                              setFormError('Nama lengkap anak/bayi wajib diisi.');
                              return;
                            }
                            if (!parentsName.trim()) {
                              setFormError('Nama kedua orang tua wajib diisi.');
                              return;
                            }
                            if (!aqiqahDate) {
                              setFormError('Tanggal pelaksanaan aqiqah wajib diisi.');
                              return;
                            }
                            if (!shippingTime) {
                              setFormError('Jam pengiriman nasi box wajib diisi.');
                              return;
                            }
                            setFormError('');
                            setAqiqahStep(2);
                          }}
                          className="btn-primary flex-1 justify-center !py-3 !text-sm gap-1"
                        >
                          Lanjut ke Add-ons <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Add-ons */}
                  {aqiqahStep === 2 && (
                    <div className="space-y-5">
                      <div className="border-b border-hairline-soft pb-2">
                        <h3 className="text-sm font-bold text-ink uppercase tracking-wider">Tambahkan Menu Ekstra (Add-ons)</h3>
                        <p className="text-xs text-ink-muted48">Tingkatkan kepuasan penerima dengan menambahkan menu ekstra per nasi box.</p>
                      </div>

                      <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                        {tambahanMenu.map((addon) => {
                          const qty = addonQuantities[addon.item] || 0;
                          return (
                            <div
                              key={addon.item}
                              className="flex items-center justify-between p-3.5 bg-canvas-parchment hover:bg-accent/[0.01] rounded-apple-md border border-hairline-soft transition-all"
                            >
                              <div className="min-w-0 pr-3">
                                <p className="text-sm font-semibold text-ink truncate">{addon.item}</p>
                                <p className="text-xs text-accent font-medium mt-0.5">+{formatRp(addon.harga)} / box</p>
                              </div>
                              <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAddonQuantities((prev) => ({
                                        ...prev,
                                        [addon.item]: Math.max(0, qty - 10),
                                      }));
                                    }}
                                    className="w-8 h-8 rounded-full bg-white hover:bg-black/[0.05] border border-hairline-soft flex items-center justify-center text-ink text-sm font-semibold active:scale-[0.93] transition-all"
                                  >
                                    -10
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAddonQuantities((prev) => ({
                                        ...prev,
                                        [addon.item]: Math.max(0, qty - 1),
                                      }));
                                    }}
                                    className="w-7 h-7 rounded-full bg-white hover:bg-black/[0.05] border border-hairline-soft flex items-center justify-center text-ink text-sm font-semibold active:scale-[0.93] transition-all"
                                  >
                                    -
                                  </button>
                                  <span className="w-8 text-center text-sm font-semibold text-ink">{qty}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAddonQuantities((prev) => ({
                                        ...prev,
                                        [addon.item]: qty + 1,
                                      }));
                                    }}
                                    className="w-7 h-7 rounded-full bg-white hover:bg-black/[0.05] border border-hairline-soft flex items-center justify-center text-ink text-sm font-semibold active:scale-[0.93] transition-all"
                                  >
                                    +
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAddonQuantities((prev) => ({
                                        ...prev,
                                        [addon.item]: qty + 10,
                                      }));
                                    }}
                                    className="w-8 h-8 rounded-full bg-white hover:bg-black/[0.05] border border-hairline-soft flex items-center justify-center text-ink text-sm font-semibold active:scale-[0.93] transition-all"
                                  >
                                    +10
                                  </button>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAddonQuantities((prev) => ({
                                        ...prev,
                                        [addon.item]: selectedPaket.paket.box,
                                      }));
                                    }}
                                    className="text-[10px] text-accent hover:underline font-semibold bg-accent/10 py-1 px-2.5 rounded-pill"
                                  >
                                    Sesuaikan Box (x{selectedPaket.paket.box})
                                  </button>
                                  {qty > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAddonQuantities((prev) => ({
                                          ...prev,
                                          [addon.item]: 0,
                                        }));
                                      }}
                                      className="text-[10px] text-ink-muted48 hover:text-red-500 font-semibold"
                                    >
                                      Reset
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Addon Pricing Live Feedback */}
                      <div className="bg-canvas-parchment rounded-apple-md border border-hairline-soft p-4 flex justify-between items-center text-xs">
                        <span className="text-ink-muted48 font-medium">Subtotal Add-ons:</span>
                        <span className="text-ink font-semibold text-sm">
                          {formatRp(
                            tambahanMenu.reduce((sum, ad) => sum + ad.harga * (addonQuantities[ad.item] || 0), 0)
                          )}
                        </span>
                      </div>

                      <div className="flex gap-3 pt-6 border-t border-hairline-soft">
                        <button
                          type="button"
                          onClick={() => setAqiqahStep(1)}
                          className="btn-secondary flex-1 justify-center !py-3 !text-sm gap-1"
                        >
                          <ChevronLeft size={16} /> Kembali
                        </button>
                        <button
                          type="button"
                          onClick={() => setAqiqahStep(3)}
                          className="btn-primary flex-1 justify-center !py-3 !text-sm gap-1"
                        >
                          Lanjut ke Akad <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Review & Akad */}
                  {aqiqahStep === 3 && (
                    <div className="space-y-5">
                      <div className="border-b border-hairline-soft pb-2">
                        <h3 className="text-sm font-bold text-ink uppercase tracking-wider">Tinjauan & Akad Syariat Aqiqah</h3>
                        <p className="text-xs text-ink-muted48">Harap periksa kembali detail konfigurasi aqiqah & setujui akad syariat.</p>
                      </div>

                      {/* Review Summary */}
                      <div className="bg-canvas-parchment rounded-apple-lg border border-hairline-soft p-4 sm:p-5 space-y-3 max-h-[220px] overflow-y-auto">
                        <div className="flex justify-between text-xs pb-2 border-b border-hairline">
                          <span className="text-ink-muted48 font-medium">Paket Terpilih</span>
                          <span className="text-ink font-bold text-right">{selectedPaket.gender.label} ({selectedPaket.paket.tier})</span>
                        </div>
                        <div className="flex justify-between text-xs pb-2 border-b border-hairline">
                          <span className="text-ink-muted48 font-medium">Jumlah Nasi Box</span>
                          <span className="text-ink font-semibold text-right">{selectedPaket.paket.box} Box ({selectedPaket.nasi === 'biasa' ? 'Nasi Biasa' : 'Nasi Kebuli'})</span>
                        </div>
                        <div className="flex justify-between text-xs pb-2 border-b border-hairline">
                          <span className="text-ink-muted48 font-medium">Nama Anak / Bayi</span>
                          <span className="text-ink font-semibold text-right">{childName} ({childGender})</span>
                        </div>
                        <div className="flex justify-between text-xs pb-2 border-b border-hairline">
                          <span className="text-ink-muted48 font-medium">Orang Tua</span>
                          <span className="text-ink font-semibold text-right">{parentsName}</span>
                        </div>
                        <div className="flex justify-between text-xs pb-2 border-b border-hairline">
                          <span className="text-ink-muted48 font-medium">Tanggal Pelaksanaan</span>
                          <span className="text-ink font-semibold text-right">{aqiqahDate} pukul {shippingTime} WIB</span>
                        </div>


                        {/* Render active add-ons */}
                        {tambahanMenu.some((addon) => (addonQuantities[addon.item] || 0) > 0) && (
                          <div className="flex flex-col text-xs pb-2 border-b border-hairline gap-1.5">
                            <span className="text-ink-muted48 font-medium">Menu Tambahan (Add-ons):</span>
                            <div className="space-y-1 pl-2">
                              {tambahanMenu
                                .filter((addon) => (addonQuantities[addon.item] || 0) > 0)
                                .map((addon) => (
                                  <div key={addon.item} className="flex justify-between items-center text-[11px]">
                                    <span className="text-ink-muted80">• {addon.item} (x{addonQuantities[addon.item]})</span>
                                    <span className="text-ink font-medium">+{formatRp(addon.harga * addonQuantities[addon.item])}</span>
                                  </div>
                                ))}
                            </div>
                          </div>
                        )}

                        {/* Price breakdown */}
                        <div className="space-y-1.5 pt-2">
                          <div className="flex justify-between text-xs text-ink-muted80">
                            <span>Harga Paket Base:</span>
                            <span>{formatRp(selectedPaket.nasi === 'biasa' ? selectedPaket.paket.hargaBiasa : selectedPaket.paket.hargaKebuli)}</span>
                          </div>
                          {tambahanMenu.some((addon) => (addonQuantities[addon.item] || 0) > 0) && (
                            <div className="flex justify-between text-xs text-ink-muted80">
                              <span>Harga Menu Tambahan:</span>
                              <span>
                                {formatRp(
                                  tambahanMenu.reduce((sum, ad) => sum + ad.harga * (addonQuantities[ad.item] || 0), 0)
                                )}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between text-sm pt-2 border-t border-hairline font-bold">
                            <span className="text-ink">Total Pembayaran:</span>
                            <span className="text-accent text-base">
                              {formatRp(
                                (selectedPaket.nasi === 'biasa' ? selectedPaket.paket.hargaBiasa : selectedPaket.paket.hargaKebuli) +
                                tambahanMenu.reduce((sum, ad) => sum + ad.harga * (addonQuantities[ad.item] || 0), 0)
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Akad Syariat Panel */}
                      <div className="bg-green-500/[0.04] rounded-apple-md border border-green-500/20 p-4">
                        <p className="text-xs font-semibold text-green-700 mb-1">📜 AKAD SYARIAT AQIQAH (WAKALAH)</p>
                        <p className="text-[10px] text-green-900/80 leading-relaxed italic mb-3">
                          "Bismillahirrohmanirrohim, saya dengan penuh kesadaran menyerahkan sepenuhnya pelaksanaan ibadah aqiqah anak saya {childName} kepada pihak Garuda Farm, meliputi pembelian hewan, penyembelihan yang sah sesuai syariat, pengolahan masakan, hingga pendistribusian nasi box secara amanah."
                        </p>
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={akadChecked}
                            onChange={(e) => setAkadChecked(e.target.checked)}
                            className="rounded border-hairline text-accent focus:ring-accent focus:ring-offset-0 focus:ring-1"
                          />
                          <span className="text-[11px] font-medium text-ink-muted80">
                            Saya (Orang Tua / Wali) menyetujui akad syariat (Wakalah) di atas.
                          </span>
                        </label>
                      </div>

                      <div className="flex gap-3 pt-6 border-t border-hairline-soft">
                        <button
                          type="button"
                          disabled={justAdded}
                          onClick={() => setAqiqahStep(2)}
                          className="btn-secondary flex-1 justify-center !py-3 !text-sm gap-1 disabled:opacity-50"
                        >
                          <ChevronLeft size={16} /> Kembali
                        </button>
                        <button
                          type="button"
                          disabled={!akadChecked || justAdded}
                          onClick={() => {
                            const basePrice = selectedPaket.nasi === 'biasa' ? selectedPaket.paket.hargaBiasa : selectedPaket.paket.hargaKebuli;
                            const addonTotal = tambahanMenu.reduce((sum, ad) => sum + ad.harga * (addonQuantities[ad.item] || 0), 0);
                            const finalPrice = basePrice + addonTotal;

                            const selectedAddons = tambahanMenu
                              .filter((addon) => (addonQuantities[addon.item] || 0) > 0)
                              .map((addon) => ({
                                item: addon.item,
                                harga: addon.harga,
                                quantity: addonQuantities[addon.item],
                              }));

                            addItem({
                              type: 'aqiqah',
                              name: `Aqiqah ${selectedPaket.gender.label}`,
                              code: `AQ-${selectedPaket.paket.tier.toUpperCase()}-${selectedPaket.paket.box}`,
                              category: 'Aqiqah',
                              price: finalPrice,
                              quantity: 1,
                              aqiqahTier: selectedPaket.paket.tier,
                              aqiqahGender: selectedPaket.gender.label,
                              aqiqahNasi: selectedPaket.nasi,
                              aqiqahBox: selectedPaket.paket.box,
                              aqiqahConfig: {
                                childName,
                                childGender,
                                parentsName,
                                aqiqahDate,
                                shippingTime,
                                shippingAddress: '',
                                addOns: selectedAddons,
                              },
                            });

                            setJustAdded(true);
                            setTimeout(() => {
                              setJustAdded(false);
                              handleCloseAqiqahModal();
                            }, 1500);
                          }}
                          className="btn-primary flex-1 justify-center !py-3 !text-sm gap-1 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
                        >
                          {justAdded ? (
                            <><Check size={16} /> Booking Berhasil!</>
                          ) : (
                            <><ShoppingCart size={16} /> Tambah ke Keranjang</>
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
    </div>
  );
}
