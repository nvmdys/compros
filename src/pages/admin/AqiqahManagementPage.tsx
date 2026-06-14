import { useEffect, useState } from 'react';
import { supabaseAdmin as supabase } from '../../lib/supabase';
import { useAlertStack } from '../../components/admin/useAlertStack';
import { AlertContainer } from '../../components/admin/AlertContainer';
import { DeleteConfirmModal } from '../../components/admin/DeleteConfirmModal';
import { AnimatedScale } from '../../components/ui/AnimatedSection';
import {
  Plus, Pencil, Trash2, Save, Loader2, X,
  Package, Utensils, List, PlusCircle, Settings, Sparkles
} from 'lucide-react';

/* ─── Interfaces ─── */
interface AqiqahPackage {
  id: string;
  name: string;
  base_price: number;
  box_count: number;
  description: string;
  badge: string;
  is_active: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

interface AnimalVariant {
  id: string;
  package_id: string;
  type: 'betina' | 'jantan';
  price: number;
}

interface CookingType {
  id: string;
  name: string;
  price_adjustment: number;
  is_active: boolean;
}

interface PackageMenuItem {
  id: string;
  package_id: string;
  name: string;
  description: string;
}

interface AddOn {
  id: string;
  name: string;
  price: number;
  unit: 'per_box' | 'flat';
  is_active: boolean;
}

interface AqiqahSettings {
  id: string;
  male_multiplier_note: string;
  info_note: string;
  minimum_order_days: number;
  available_delivery_time: string[];
}

function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
}

type TabType = 'packages' | 'variants' | 'cooking' | 'menu' | 'addons' | 'settings';

export function AqiqahManagementPage() {
  const [activeTab, setActiveTab] = useState<TabType>('packages');
  const { alerts, pushAlert, removeAlert } = useAlertStack();

  /* ─── Shared Loading States ─── */
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  /* ─── Tab 1: Packages States ─── */
  const [packages, setPackages] = useState<AqiqahPackage[]>([]);
  const [packageModalOpen, setPackageModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<AqiqahPackage | null>(null);
  const [packageForm, setPackageForm] = useState({
    name: '', base_price: 0, box_count: 50, description: '', badge: '', is_active: true, display_order: 0
  });
  const [deletePackageOpen, setDeletePackageOpen] = useState(false);
  const [selectedDeletePackage, setSelectedDeletePackage] = useState<AqiqahPackage | null>(null);

  /* ─── Tab 2: Animal Variants States ─── */
  const [variants, setVariants] = useState<AnimalVariant[]>([]);
  const [variantModalOpen, setVariantModalOpen] = useState(false);
  const [selectedVariantPkg, setSelectedVariantPkg] = useState<AqiqahPackage | null>(null);
  const [betinaPrice, setBetinaPrice] = useState(0);
  const [jantanPrice, setJantanPrice] = useState(0);

  /* ─── Tab 3: Cooking Types States ─── */
  const [cookingTypes, setCookingTypes] = useState<CookingType[]>([]);
  const [cookingModalOpen, setCookingModalOpen] = useState(false);
  const [editingCooking, setEditingCooking] = useState<CookingType | null>(null);
  const [cookingForm, setCookingForm] = useState({
    name: '', price_adjustment: 0, is_active: true
  });
  const [deleteCookingOpen, setDeleteCookingOpen] = useState(false);
  const [selectedDeleteCooking, setSelectedDeleteCooking] = useState<CookingType | null>(null);

  /* ─── Tab 4: Package Menu Items States ─── */
  const [menuItems, setMenuItems] = useState<PackageMenuItem[]>([]);
  const [selectedMenuPkgId, setSelectedMenuPkgId] = useState<string>('');
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<PackageMenuItem | null>(null);
  const [menuForm, setMenuForm] = useState({
    name: '', description: ''
  });
  const [deleteMenuOpen, setDeleteMenuOpen] = useState(false);
  const [selectedDeleteMenu, setSelectedDeleteMenu] = useState<PackageMenuItem | null>(null);

  /* ─── Tab 5: Add-ons States ─── */
  const [addons, setAddons] = useState<AddOn[]>([]);
  const [addonModalOpen, setAddonModalOpen] = useState(false);
  const [editingAddon, setEditingAddon] = useState<AddOn | null>(null);
  const [addonForm, setAddonForm] = useState({
    name: '', price: 0, unit: 'per_box' as 'per_box' | 'flat', is_active: true
  });
  const [deleteAddonOpen, setDeleteAddonOpen] = useState(false);
  const [selectedDeleteAddon, setSelectedDeleteAddon] = useState<AddOn | null>(null);

  /* ─── Tab 6: Settings States ─── */
  const [settings, setSettings] = useState<AqiqahSettings | null>(null);
  const [newTimeInput, setNewTimeInput] = useState('');

  /* ─── Fetch Handlers ─── */
  const loadData = async () => {
    setLoading(true);
    try {
      const { data: pkgs, error: errPkgs } = await supabase.from('aqiqah_packages').select('*').order('display_order', { ascending: true });
      if (errPkgs) throw errPkgs;
      setPackages(pkgs || []);

      const { data: vars, error: errVars } = await supabase.from('aqiqah_animal_variants').select('*');
      if (errVars) throw errVars;
      setVariants(vars || []);

      const { data: cooks, error: errCooks } = await supabase.from('cooking_types').select('*').order('created_at', { ascending: true });
      if (errCooks) throw errCooks;
      setCookingTypes(cooks || []);

      const { data: menus, error: errMenus } = await supabase.from('package_menu_items').select('*').order('created_at', { ascending: true });
      if (errMenus) throw errMenus;
      setMenuItems(menus || []);

      const { data: ads, error: errAds } = await supabase.from('add_ons').select('*').order('created_at', { ascending: true });
      if (errAds) throw errAds;
      setAddons(ads || []);

      const { data: sets, error: errSets } = await supabase.from('aqiqah_settings').select('*');
      if (errSets) throw errSets;
      
      if (sets && sets.length > 0) {
        setSettings(sets[0]);
      } else {
        // Create settings if not present
        const defaultSettings = {
          male_multiplier_note: 'Untuk anak laki-laki, harga paket dikalikan 2',
          info_note: 'Untuk anak laki-laki, harga paket dikalikan 2 (membutuhkan 2 ekor kambing/domba sesuai sunnah). Paket sudah termasuk dokumentasi penyembelihan, sertifikat dengan frame, souvenir domba, goodie bag, plastik satuan, dan kartu ucapan.',
          minimum_order_days: 2,
          available_delivery_time: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00']
        };
        const { data: newSets, error: errNewSets } = await supabase.from('aqiqah_settings').insert(defaultSettings).select();
        if (errNewSets) throw errNewSets;
        if (newSets && newSets.length > 0) setSettings(newSets[0]);
      }

      if (pkgs && pkgs.length > 0 && !selectedMenuPkgId) {
        setSelectedMenuPkgId(pkgs[0].id);
      }
    } catch (err: any) {
      console.error('Error loading admin aqiqah data:', err);
      pushAlert({ type: 'error', title: 'Gagal Memuat', message: err.message || 'Koneksi ke database bermasalah.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ─── CRUD 1: Packages ─── */
  const openAddPackage = () => {
    setEditingPackage(null);
    setPackageForm({ name: '', base_price: 0, box_count: 50, description: '', badge: '', is_active: true, display_order: packages.length + 1 });
    setPackageModalOpen(true);
  };

  const openEditPackage = (pkg: AqiqahPackage) => {
    setEditingPackage(pkg);
    setPackageForm({
      name: pkg.name,
      base_price: pkg.base_price,
      box_count: pkg.box_count,
      description: pkg.description || '',
      badge: pkg.badge || '',
      is_active: pkg.is_active,
      display_order: pkg.display_order
    });
    setPackageModalOpen(true);
  };

  const savePackage = async () => {
    if (!packageForm.name.trim() || packageForm.base_price < 0 || packageForm.box_count <= 0) {
      pushAlert({ type: 'error', title: 'Validasi Gagal', message: 'Nama, harga, dan jumlah box wajib diisi dengan benar.' });
      return;
    }
    setSubmitLoading(true);
    const payload = {
      name: packageForm.name,
      base_price: Number(packageForm.base_price),
      box_count: Number(packageForm.box_count),
      description: packageForm.description,
      badge: packageForm.badge,
      is_active: packageForm.is_active,
      display_order: Number(packageForm.display_order),
      updated_at: new Date().toISOString()
    };

    let error = null;
    if (editingPackage) {
      const res = await supabase.from('aqiqah_packages').update(payload).eq('id', editingPackage.id);
      error = res.error;
    } else {
      const res = await supabase.from('aqiqah_packages').insert({ ...payload, created_at: new Date().toISOString() });
      error = res.error;
    }

    setSubmitLoading(false);
    if (error) {
      pushAlert({ type: 'error', title: 'Simpan Gagal', message: error.message });
    } else {
      pushAlert({ type: 'success', title: 'Berhasil', message: `Paket ${packageForm.name} berhasil disimpan.` });
      setPackageModalOpen(false);
      loadData();
    }
  };

  const handleDeletePackage = (pkg: AqiqahPackage) => {
    setSelectedDeletePackage(pkg);
    setDeletePackageOpen(true);
  };

  const confirmDeletePackage = async () => {
    if (!selectedDeletePackage) return;
    setSubmitLoading(true);
    const { error } = await supabase.from('aqiqah_packages').delete().eq('id', selectedDeletePackage.id);
    setSubmitLoading(false);
    setDeletePackageOpen(false);
    if (error) {
      pushAlert({ type: 'error', title: 'Hapus Gagal', message: error.message });
    } else {
      pushAlert({ type: 'success', title: 'Berhasil', message: `Paket ${selectedDeletePackage.name} berhasil dihapus.` });
      setSelectedDeletePackage(null);
      loadData();
    }
  };

  /* ─── CRUD 2: Animal Variants ─── */
  const openEditVariant = (pkg: AqiqahPackage) => {
    setSelectedVariantPkg(pkg);
    const bVar = variants.find(v => v.package_id === pkg.id && v.type === 'betina');
    const jVar = variants.find(v => v.package_id === pkg.id && v.type === 'jantan');
    setBetinaPrice(bVar ? bVar.price : pkg.base_price);
    setJantanPrice(jVar ? jVar.price : pkg.base_price * 1.25);
    setVariantModalOpen(true);
  };

  const saveVariants = async () => {
    if (!selectedVariantPkg) return;
    setSubmitLoading(true);

    const upsertData = [
      { package_id: selectedVariantPkg.id, type: 'betina', price: Number(betinaPrice), updated_at: new Date().toISOString() },
      { package_id: selectedVariantPkg.id, type: 'jantan', price: Number(jantanPrice), updated_at: new Date().toISOString() }
    ];

    const { error } = await supabase.from('aqiqah_animal_variants').upsert(upsertData, { onConflict: 'package_id, type' });
    setSubmitLoading(false);

    if (error) {
      pushAlert({ type: 'error', title: 'Simpan Gagal', message: error.message });
    } else {
      pushAlert({ type: 'success', title: 'Berhasil', message: `Harga varian hewan untuk paket ${selectedVariantPkg.name} berhasil diperbarui.` });
      setVariantModalOpen(false);
      loadData();
    }
  };

  /* ─── CRUD 3: Cooking Types ─── */
  const openAddCooking = () => {
    setEditingCooking(null);
    setCookingForm({ name: '', price_adjustment: 0, is_active: true });
    setCookingModalOpen(true);
  };

  const openEditCooking = (c: CookingType) => {
    setEditingCooking(c);
    setCookingForm({
      name: c.name,
      price_adjustment: c.price_adjustment,
      is_active: c.is_active
    });
    setCookingModalOpen(true);
  };

  const saveCooking = async () => {
    if (!cookingForm.name.trim()) {
      pushAlert({ type: 'error', title: 'Validasi Gagal', message: 'Nama jenis masakan wajib diisi.' });
      return;
    }
    setSubmitLoading(true);
    const payload = {
      name: cookingForm.name,
      price_adjustment: Number(cookingForm.price_adjustment),
      is_active: cookingForm.is_active,
      updated_at: new Date().toISOString()
    };

    let error = null;
    if (editingCooking) {
      const res = await supabase.from('cooking_types').update(payload).eq('id', editingCooking.id);
      error = res.error;
    } else {
      const res = await supabase.from('cooking_types').insert({ ...payload, created_at: new Date().toISOString() });
      error = res.error;
    }

    setSubmitLoading(false);
    if (error) {
      pushAlert({ type: 'error', title: 'Simpan Gagal', message: error.message });
    } else {
      pushAlert({ type: 'success', title: 'Berhasil', message: `Jenis masakan ${cookingForm.name} berhasil disimpan.` });
      setCookingModalOpen(false);
      loadData();
    }
  };

  const handleDeleteCooking = (c: CookingType) => {
    setSelectedDeleteCooking(c);
    setDeleteCookingOpen(true);
  };

  const confirmDeleteCooking = async () => {
    if (!selectedDeleteCooking) return;
    setSubmitLoading(true);
    const { error } = await supabase.from('cooking_types').delete().eq('id', selectedDeleteCooking.id);
    setSubmitLoading(false);
    setDeleteCookingOpen(false);
    if (error) {
      pushAlert({ type: 'error', title: 'Hapus Gagal', message: error.message });
    } else {
      pushAlert({ type: 'success', title: 'Berhasil', message: `Jenis masakan ${selectedDeleteCooking.name} berhasil dihapus.` });
      setSelectedDeleteCooking(null);
      loadData();
    }
  };

  /* ─── CRUD 4: Menu Items ─── */
  const openAddMenu = () => {
    setEditingMenu(null);
    setMenuForm({ name: '', description: '' });
    setMenuModalOpen(true);
  };

  const openEditMenu = (m: PackageMenuItem) => {
    setEditingMenu(m);
    setMenuForm({
      name: m.name,
      description: m.description || ''
    });
    setMenuModalOpen(true);
  };

  const saveMenu = async () => {
    if (!menuForm.name.trim() || !selectedMenuPkgId) {
      pushAlert({ type: 'error', title: 'Validasi Gagal', message: 'Nama menu wajib diisi dan paket induk harus valid.' });
      return;
    }
    setSubmitLoading(true);
    const payload = {
      package_id: selectedMenuPkgId,
      name: menuForm.name,
      description: menuForm.description,
      updated_at: new Date().toISOString()
    };

    let error = null;
    if (editingMenu) {
      const res = await supabase.from('package_menu_items').update(payload).eq('id', editingMenu.id);
      error = res.error;
    } else {
      const res = await supabase.from('package_menu_items').insert({ ...payload, created_at: new Date().toISOString() });
      error = res.error;
    }

    setSubmitLoading(false);
    if (error) {
      pushAlert({ type: 'error', title: 'Simpan Gagal', message: error.message });
    } else {
      pushAlert({ type: 'success', title: 'Berhasil', message: `Menu ${menuForm.name} berhasil disimpan.` });
      setMenuModalOpen(false);
      loadData();
    }
  };

  const handleDeleteMenu = (m: PackageMenuItem) => {
    setSelectedDeleteMenu(m);
    setDeleteMenuOpen(true);
  };

  const confirmDeleteMenu = async () => {
    if (!selectedDeleteMenu) return;
    setSubmitLoading(true);
    const { error } = await supabase.from('package_menu_items').delete().eq('id', selectedDeleteMenu.id);
    setSubmitLoading(false);
    setDeleteMenuOpen(false);
    if (error) {
      pushAlert({ type: 'error', title: 'Hapus Gagal', message: error.message });
    } else {
      pushAlert({ type: 'success', title: 'Berhasil', message: `Menu ${selectedDeleteMenu.name} berhasil dihapus.` });
      setSelectedDeleteMenu(null);
      loadData();
    }
  };

  /* ─── CRUD 5: Add-ons ─── */
  const openAddAddon = () => {
    setEditingAddon(null);
    setAddonForm({ name: '', price: 0, unit: 'per_box', is_active: true });
    setAddonModalOpen(true);
  };

  const openEditAddon = (a: AddOn) => {
    setEditingAddon(a);
    setAddonForm({
      name: a.name,
      price: a.price,
      unit: a.unit,
      is_active: a.is_active
    });
    setAddonModalOpen(true);
  };

  const saveAddon = async () => {
    if (!addonForm.name.trim() || addonForm.price < 0) {
      pushAlert({ type: 'error', title: 'Validasi Gagal', message: 'Nama dan harga add-on wajib diisi.' });
      return;
    }
    setSubmitLoading(true);
    const payload = {
      name: addonForm.name,
      price: Number(addonForm.price),
      unit: addonForm.unit,
      is_active: addonForm.is_active,
      updated_at: new Date().toISOString()
    };

    let error = null;
    if (editingAddon) {
      const res = await supabase.from('add_ons').update(payload).eq('id', editingAddon.id);
      error = res.error;
    } else {
      const res = await supabase.from('add_ons').insert({ ...payload, created_at: new Date().toISOString() });
      error = res.error;
    }

    setSubmitLoading(false);
    if (error) {
      pushAlert({ type: 'error', title: 'Simpan Gagal', message: error.message });
    } else {
      pushAlert({ type: 'success', title: 'Berhasil', message: `Add-on ${addonForm.name} berhasil disimpan.` });
      setAddonModalOpen(false);
      loadData();
    }
  };

  const handleDeleteAddon = (a: AddOn) => {
    setSelectedDeleteAddon(a);
    setDeleteAddonOpen(true);
  };

  const confirmDeleteAddon = async () => {
    if (!selectedDeleteAddon) return;
    setSubmitLoading(true);
    const { error } = await supabase.from('add_ons').delete().eq('id', selectedDeleteAddon.id);
    setSubmitLoading(false);
    setDeleteAddonOpen(false);
    if (error) {
      pushAlert({ type: 'error', title: 'Hapus Gagal', message: error.message });
    } else {
      pushAlert({ type: 'success', title: 'Berhasil', message: `Add-on ${selectedDeleteAddon.name} berhasil dihapus.` });
      setSelectedDeleteAddon(null);
      loadData();
    }
  };

  /* ─── CRUD 6: Settings ─── */
  const addDeliveryTime = () => {
    if (!newTimeInput.trim()) return;
    // Regex validate HH:MM
    if (!/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(newTimeInput)) {
      pushAlert({ type: 'error', title: 'Format Salah', message: 'Gunakan format jam 24 jam yang valid, contoh: 08:00' });
      return;
    }
    if (settings) {
      const times = [...(settings.available_delivery_time || [])];
      if (times.includes(newTimeInput)) {
        pushAlert({ type: 'error', title: 'Duplikat', message: 'Jam pengiriman sudah ada dalam daftar.' });
        return;
      }
      times.push(newTimeInput);
      times.sort();
      setSettings({ ...settings, available_delivery_time: times });
      setNewTimeInput('');
    }
  };

  const removeDeliveryTime = (time: string) => {
    if (settings) {
      const times = (settings.available_delivery_time || []).filter(t => t !== time);
      setSettings({ ...settings, available_delivery_time: times });
    }
  };

  const saveSettings = async () => {
    if (!settings) return;
    setSubmitLoading(true);
    const { error } = await supabase
      .from('aqiqah_settings')
      .update({
        male_multiplier_note: settings.male_multiplier_note,
        info_note: settings.info_note,
        minimum_order_days: Number(settings.minimum_order_days),
        available_delivery_time: settings.available_delivery_time,
        updated_at: new Date().toISOString()
      })
      .eq('id', settings.id);

    setSubmitLoading(false);
    if (error) {
      pushAlert({ type: 'error', title: 'Simpan Gagal', message: error.message });
    } else {
      pushAlert({ type: 'success', title: 'Berhasil', message: 'Pengaturan Aqiqah berhasil disimpan.' });
      loadData();
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* ─── Sub Navigation Tabs ─── */}
      <div className="bg-white rounded-xl border border-gray-200 p-2 flex flex-wrap gap-1 shadow-sm">
        {[
          { id: 'packages', label: '1. Paket Aqiqah', icon: Package },
          { id: 'variants', label: '2. Varian Hewan', icon: Sparkles },
          { id: 'cooking', label: '3. Jenis Masakan', icon: Utensils },
          { id: 'menu', label: '4. Menu Paket', icon: List },
          { id: 'addons', label: '5. Add-ons', icon: PlusCircle },
          { id: 'settings', label: '6. Pengaturan', icon: Settings },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-[#D32F2F] text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── TAB CONTENT ─── */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-16 flex flex-col items-center justify-center shadow-sm">
          <Loader2 size={36} className="text-[#D32F2F] animate-spin mb-3" />
          <p className="text-gray-500 text-sm font-medium">Memuat data manajemen Aqiqah...</p>
        </div>
      ) : (
        <AnimatedScale>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            {/* ─── TAB 1: Aqiqah Packages ─── */}
            {activeTab === 'packages' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Kelola Paket Aqiqah</h2>
                    <p className="text-xs text-gray-500 mt-1">Daftar paket utama (Hemat, Spesial, Istimewa) yang akan ditawarkan di frontend.</p>
                  </div>
                  <button
                    onClick={openAddPackage}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#D32F2F] text-white text-sm font-semibold rounded-lg hover:bg-[#B71C1C] transition-colors shadow-sm"
                  >
                    <Plus size={16} />
                    Tambah Paket
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Urutan</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama Paket</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Badge</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Base Price</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Jumlah Box</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {packages.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-5 py-10 text-center text-gray-400 text-sm">Belum ada paket aqiqah dibuat.</td>
                        </tr>
                      ) : (
                        packages.map((pkg) => (
                          <tr key={pkg.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-5 py-4 text-sm font-semibold text-gray-900">#{pkg.display_order}</td>
                            <td className="px-5 py-4 text-sm">
                              <span className="font-bold text-gray-900">{pkg.name}</span>
                              <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">{pkg.description}</p>
                            </td>
                            <td className="px-5 py-4 text-sm">
                              {pkg.badge ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                                  {pkg.badge}
                                </span>
                              ) : (
                                <span className="text-gray-300">-</span>
                              )}
                            </td>
                            <td className="px-5 py-4 text-sm font-bold text-[#D32F2F]">{formatRupiah(pkg.base_price)}</td>
                            <td className="px-5 py-4 text-sm font-medium text-gray-700">{pkg.box_count} Box</td>
                            <td className="px-5 py-4 text-sm">
                              {pkg.is_active ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                                  Aktif
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                                  Non-aktif
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => openEditPackage(pkg)}
                                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Edit"
                                >
                                  <Pencil size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeletePackage(pkg)}
                                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Hapus"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ─── TAB 2: Animal Variants ─── */}
            {activeTab === 'variants' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Kelola Harga Varian Hewan Aqiqah</h2>
                  <p className="text-xs text-gray-500 mt-1">Sesuaikan harga final kambing Betina & Jantan secara dinamis untuk tiap paket Aqiqah.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {packages.map((pkg) => {
                    const bVar = variants.find(v => v.package_id === pkg.id && v.type === 'betina');
                    const jVar = variants.find(v => v.package_id === pkg.id && v.type === 'jantan');
                    return (
                      <div key={pkg.id} className="border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-white flex flex-col">
                        <div className="bg-gray-50 border-b border-gray-100 px-5 py-4">
                          <span className="text-[10px] uppercase font-bold text-[#D32F2F] tracking-wide">Paket Utama</span>
                          <h3 className="text-lg font-bold text-gray-900 mt-0.5">{pkg.name} ({pkg.box_count} Box)</h3>
                        </div>
                        <div className="p-5 flex-1 space-y-4">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-500 font-semibold flex items-center gap-1.5">
                              🌸 Varian Betina
                            </span>
                            <span className="font-bold text-gray-900">
                              {bVar ? formatRupiah(bVar.price) : formatRupiah(pkg.base_price)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-500 font-semibold flex items-center gap-1.5">
                              🐐 Varian Jantan
                            </span>
                            <span className="font-bold text-gray-900">
                              {jVar ? formatRupiah(jVar.price) : formatRupiah(pkg.base_price * 1.25)}
                            </span>
                          </div>
                        </div>
                        <div className="p-4 bg-gray-50 border-t border-gray-100">
                          <button
                            onClick={() => openEditVariant(pkg)}
                            className="w-full flex items-center justify-center gap-2 py-2 bg-white hover:bg-gray-50 text-gray-700 text-sm font-semibold border border-gray-200 rounded-lg shadow-sm transition-all"
                          >
                            <Pencil size={14} />
                            Sesuaikan Harga Varian
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ─── TAB 3: Cooking Types ─── */}
            {activeTab === 'cooking' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Kelola Jenis Masakan</h2>
                    <p className="text-xs text-gray-500 mt-1">Jenis masakan nasi box yang dapat dipilih pembeli beserta nominal tambahan harganya (contoh: Nasi Kebuli +400k).</p>
                  </div>
                  <button
                    onClick={openAddCooking}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#D32F2F] text-white text-sm font-semibold rounded-lg hover:bg-[#B71C1C] transition-colors shadow-sm"
                  >
                    <Plus size={16} />
                    Tambah Jenis Masakan
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama Masakan</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Penyesuaian Harga (Adjustment)</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {cookingTypes.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-5 py-10 text-center text-gray-400 text-sm">Belum ada jenis masakan ditambahkan.</td>
                        </tr>
                      ) : (
                        cookingTypes.map((cook) => (
                          <tr key={cook.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-5 py-4 text-sm font-bold text-gray-900">{cook.name}</td>
                            <td className="px-5 py-4 text-sm font-semibold text-gray-700">
                              {cook.price_adjustment === 0 ? (
                                <span className="text-green-600 font-medium">Gratis (Tanpa Tambahan)</span>
                              ) : (
                                <span className="text-amber-600">+{formatRupiah(cook.price_adjustment)}</span>
                              )}
                            </td>
                            <td className="px-5 py-4 text-sm">
                              {cook.is_active ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                                  Aktif
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                                  Non-aktif
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => openEditCooking(cook)}
                                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Edit"
                                >
                                  <Pencil size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeleteCooking(cook)}
                                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Hapus"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ─── TAB 4: Package Menu Items ─── */}
            {activeTab === 'menu' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Kelola Menu Bawaan Paket</h2>
                    <p className="text-xs text-gray-500 mt-1">Daftar olahan masakan yang termasuk dalam masing-masing paket aqiqah.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="text-sm font-semibold text-gray-700 whitespace-nowrap">Filter Paket:</label>
                    <select
                      value={selectedMenuPkgId}
                      onChange={(e) => setSelectedMenuPkgId(e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                    >
                      {packages.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.box_count} Box)</option>
                      ))}
                    </select>
                    <button
                      onClick={openAddMenu}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#D32F2F] text-white text-sm font-semibold rounded-lg hover:bg-[#B71C1C] transition-colors shadow-sm"
                    >
                      <Plus size={16} />
                      Tambah Menu
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama Hidangan</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Keterangan / Deskripsi</th>
                        <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {menuItems.filter(m => m.package_id === selectedMenuPkgId).length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-5 py-10 text-center text-gray-400 text-sm">Belum ada menu bawaan ditambahkan untuk paket ini.</td>
                        </tr>
                      ) : (
                        menuItems
                          .filter(m => m.package_id === selectedMenuPkgId)
                          .map((menu) => (
                            <tr key={menu.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-5 py-4 text-sm font-bold text-gray-900">{menu.name}</td>
                              <td className="px-5 py-4 text-sm text-gray-500">{menu.description || <span className="text-gray-300 italic">Tidak ada deskripsi</span>}</td>
                              <td className="px-5 py-4 text-right">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={() => openEditMenu(menu)}
                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Edit"
                                  >
                                    <Pencil size={16} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteMenu(menu)}
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Hapus"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ─── TAB 5: Add-ons ─── */}
            {activeTab === 'addons' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Kelola Menu Tambahan (Add-ons)</h2>
                    <p className="text-xs text-gray-500 mt-1">Daftar hidangan sampingan (seperti Pudding, Buah, Kentang Balado) yang dapat dibeli opsional per porsi/box.</p>
                  </div>
                  <button
                    onClick={openAddAddon}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#D32F2F] text-white text-sm font-semibold rounded-lg hover:bg-[#B71C1C] transition-colors shadow-sm"
                  >
                    <Plus size={16} />
                    Tambah Add-on
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama Menu Ekstra</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Harga Satuan</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Satuan Unit</th>
                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {addons.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-10 text-center text-gray-400 text-sm">Belum ada menu add-ons ditambahkan.</td>
                        </tr>
                      ) : (
                        addons.map((ad) => (
                          <tr key={ad.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-5 py-4 text-sm font-bold text-gray-900">{ad.name}</td>
                            <td className="px-5 py-4 text-sm font-bold text-[#D32F2F]">{formatRupiah(ad.price)}</td>
                            <td className="px-5 py-4 text-sm text-gray-600">
                              {ad.unit === 'per_box' ? 'Per Box Nasi' : 'Flat (Sekali Pesan)'}
                            </td>
                            <td className="px-5 py-4 text-sm">
                              {ad.is_active ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                                  Aktif
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                                  Non-aktif
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => openEditAddon(ad)}
                                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Edit"
                                >
                                  <Pencil size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeleteAddon(ad)}
                                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Hapus"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ─── TAB 6: Settings ─── */}
            {activeTab === 'settings' && settings && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Pengaturan Khusus Ibadah Aqiqah</h2>
                  <p className="text-xs text-gray-500 mt-1">Kelola instruksi syariat, kebijakan batas pesan minimal, dan opsi jam pengiriman.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                  {/* Left Column */}
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Batas Hari Minimum Pemesanan (H-X)</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          min={1}
                          max={30}
                          value={settings.minimum_order_days}
                          onChange={(e) => setSettings({ ...settings, minimum_order_days: Math.max(1, Number(e.target.value)) })}
                          className="w-24 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F] font-semibold"
                        />
                        <span className="text-sm text-gray-500">Hari sebelum pelaksanaan acara.</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Catatan Syariat Anak Laki-Laki (Multiplier Note)</label>
                      <textarea
                        rows={2}
                        value={settings.male_multiplier_note}
                        onChange={(e) => setSettings({ ...settings, male_multiplier_note: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg p-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F] resize-none"
                        placeholder="Contoh: Untuk anak laki-laki, harga paket dikalikan 2"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Catatan Informasi Lengkap (Informasi Tambahan)</label>
                      <textarea
                        rows={5}
                        value={settings.info_note}
                        onChange={(e) => setSettings({ ...settings, info_note: e.target.value })}
                        className="w-full border border-gray-200 rounded-lg p-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F] resize-none leading-relaxed"
                        placeholder="Tuliskan catatan informasi yang akan muncul di bawah pricing frontend..."
                      />
                    </div>
                  </div>

                  {/* Right Column: Time Options */}
                  <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Opsi Jam Pengiriman</h3>
                      <p className="text-xs text-gray-500 mt-1">Daftar pilihan jam pengiriman nasi box yang dapat dipilih oleh pembeli.</p>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Contoh: 09:30"
                        value={newTimeInput}
                        onChange={(e) => setNewTimeInput(e.target.value)}
                        className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                      />
                      <button
                        type="button"
                        onClick={addDeliveryTime}
                        className="px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
                      >
                        Tambah Jam
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {(settings.available_delivery_time || []).length === 0 ? (
                        <p className="text-xs text-gray-400 italic">Belum ada jam pengiriman ditentukan. Frontend akan default ke input manual.</p>
                      ) : (
                        settings.available_delivery_time.map(t => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-gray-200 text-gray-800 shadow-sm"
                          >
                            ⏰ {t} WIB
                            <button
                              type="button"
                              onClick={() => removeDeliveryTime(t)}
                              className="text-gray-400 hover:text-red-500 font-bold ml-1"
                            >
                              ×
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-100 flex justify-end">
                  <button
                    onClick={saveSettings}
                    disabled={submitLoading}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#D32F2F] text-white text-sm font-bold rounded-lg hover:bg-[#B71C1C] disabled:bg-gray-400 disabled:cursor-not-allowed transition-all shadow-sm"
                  >
                    {submitLoading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    Simpan Pengaturan
                  </button>
                </div>
              </div>
            )}
          </div>
        </AnimatedScale>
      )}

      {/* ─── MODALS ─── */}

      {/* MODAL 1: Package Add/Edit */}
      {packageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden max-w-lg w-full">
            <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">{editingPackage ? 'Edit Paket Aqiqah' : 'Tambah Paket Aqiqah'}</h3>
              <button onClick={() => setPackageModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Paket *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Hemat"
                    value={packageForm.name}
                    onChange={(e) => setPackageForm({ ...packageForm, name: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Badge (Opsional)</label>
                  <input
                    type="text"
                    placeholder="Contoh: Populer"
                    value={packageForm.badge}
                    onChange={(e) => setPackageForm({ ...packageForm, badge: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Base Price (Betina) *</label>
                  <input
                    type="number"
                    required
                    placeholder="Contoh: 2400000"
                    value={packageForm.base_price}
                    onChange={(e) => setPackageForm({ ...packageForm, base_price: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Jumlah Box Nasi *</label>
                  <input
                    type="number"
                    required
                    placeholder="Contoh: 50"
                    value={packageForm.box_count}
                    onChange={(e) => setPackageForm({ ...packageForm, box_count: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Urutan Tampil *</label>
                  <input
                    type="number"
                    required
                    value={packageForm.display_order}
                    onChange={(e) => setPackageForm({ ...packageForm, display_order: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                  />
                </div>
                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={packageForm.is_active}
                      onChange={(e) => setPackageForm({ ...packageForm, is_active: e.target.checked })}
                      className="rounded border-gray-200 text-[#D32F2F] focus:ring-[#D32F2F]"
                    />
                    <span className="text-sm font-semibold text-gray-700">Aktifkan Paket</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Deskripsi Paket</label>
                <textarea
                  rows={3}
                  placeholder="Keterangan singkat mengenai paket ini..."
                  value={packageForm.description}
                  onChange={(e) => setPackageForm({ ...packageForm, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F] resize-none"
                />
              </div>
            </div>
            <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={() => setPackageModalOpen(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-colors"
              >
                Batal
              </button>
              <button
                onClick={savePackage}
                disabled={submitLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D32F2F] text-white text-sm font-semibold rounded-lg hover:bg-[#B71C1C] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {submitLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Animal Variants Price Adjustment */}
      {variantModalOpen && selectedVariantPkg && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden max-w-sm w-full">
            <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Set Varian Harga</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Paket {selectedVariantPkg.name}</p>
              </div>
              <button onClick={() => setVariantModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">🌸 Harga Hewan Betina (IDR)</label>
                <input
                  type="number"
                  placeholder="Base Price"
                  value={betinaPrice}
                  onChange={(e) => setBetinaPrice(Number(e.target.value))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F] font-bold text-[#D32F2F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">🐐 Harga Hewan Jantan (IDR)</label>
                <input
                  type="number"
                  placeholder="Premium Price"
                  value={jantanPrice}
                  onChange={(e) => setJantanPrice(Number(e.target.value))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F] font-bold text-[#D32F2F]"
                />
              </div>
            </div>
            <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={() => setVariantModalOpen(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-colors"
              >
                Batal
              </button>
              <button
                onClick={saveVariants}
                disabled={submitLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D32F2F] text-white text-sm font-semibold rounded-lg hover:bg-[#B71C1C] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {submitLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Cooking Type Add/Edit */}
      {cookingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden max-w-sm w-full">
            <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">{editingCooking ? 'Edit Jenis Masakan' : 'Tambah Jenis Masakan'}</h3>
              <button onClick={() => setCookingModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Masakan *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Nasi Kebuli"
                  value={cookingForm.name}
                  onChange={(e) => setCookingForm({ ...cookingForm, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nominal Tambahan Harga (IDR)</label>
                <input
                  type="number"
                  placeholder="Contoh: 400000"
                  value={cookingForm.price_adjustment}
                  onChange={(e) => setCookingForm({ ...cookingForm, price_adjustment: Number(e.target.value) })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                />
              </div>

              <div className="flex items-center pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={cookingForm.is_active}
                    onChange={(e) => setCookingForm({ ...cookingForm, is_active: e.target.checked })}
                    className="rounded border-gray-200 text-[#D32F2F] focus:ring-[#D32F2F]"
                  />
                  <span className="text-sm font-semibold text-gray-700">Aktifkan Masakan</span>
                </label>
              </div>
            </div>
            <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={() => setCookingModalOpen(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-colors"
              >
                Batal
              </button>
              <button
                onClick={saveCooking}
                disabled={submitLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D32F2F] text-white text-sm font-semibold rounded-lg hover:bg-[#B71C1C] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {submitLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Menu Item Add/Edit */}
      {menuModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden max-w-sm w-full">
            <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">{editingMenu ? 'Edit Menu Bawaan' : 'Tambah Menu Bawaan'}</h3>
              <button onClick={() => setMenuModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Hidangan *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Gulai Kepala Kambing"
                  value={menuForm.name}
                  onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Deskripsi / Detail Hidangan</label>
                <input
                  type="text"
                  placeholder="Contoh: Diolah dengan bumbu rempah aromatik khas"
                  value={menuForm.description}
                  onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                />
              </div>
            </div>
            <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={() => setMenuModalOpen(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-colors"
              >
                Batal
              </button>
              <button
                onClick={saveMenu}
                disabled={submitLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D32F2F] text-white text-sm font-semibold rounded-lg hover:bg-[#B71C1C] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {submitLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: Add-on Add/Edit */}
      {addonModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden max-w-sm w-full">
            <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">{editingAddon ? 'Edit Menu Add-on' : 'Tambah Menu Add-on'}</h3>
              <button onClick={() => setAddonModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Add-on *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Pudding Cokelat"
                  value={addonForm.name}
                  onChange={(e) => setAddonForm({ ...addonForm, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Harga Satuan *</label>
                  <input
                    type="number"
                    required
                    placeholder="5000"
                    value={addonForm.price}
                    onChange={(e) => setAddonForm({ ...addonForm, price: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Tipe Unit *</label>
                  <select
                    value={addonForm.unit}
                    onChange={(e) => setAddonForm({ ...addonForm, unit: e.target.value as 'per_box' | 'flat' })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-[#D32F2F]"
                  >
                    <option value="per_box">Per Box Nasi</option>
                    <option value="flat">Flat (Sekali Pesan)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={addonForm.is_active}
                    onChange={(e) => setAddonForm({ ...addonForm, is_active: e.target.checked })}
                    className="rounded border-gray-200 text-[#D32F2F] focus:ring-[#D32F2F]"
                  />
                  <span className="text-sm font-semibold text-gray-700">Aktifkan Add-on</span>
                </label>
              </div>
            </div>
            <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={() => setAddonModalOpen(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-colors"
              >
                Batal
              </button>
              <button
                onClick={saveAddon}
                disabled={submitLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D32F2F] text-white text-sm font-semibold rounded-lg hover:bg-[#B71C1C] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {submitLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODALS */}
      <DeleteConfirmModal
        isOpen={deletePackageOpen}
        onClose={() => setDeletePackageOpen(false)}
        onConfirm={confirmDeletePackage}
        loading={submitLoading}
        title="Hapus Paket Aqiqah"
        message={`Apakah Anda yakin ingin menghapus paket aqiqah "${selectedDeletePackage?.name}"? Tindakan ini akan menghapus semua menu bawaan & varian hewan terkait.`}
      />

      <DeleteConfirmModal
        isOpen={deleteCookingOpen}
        onClose={() => setDeleteCookingOpen(false)}
        onConfirm={confirmDeleteCooking}
        loading={submitLoading}
        title="Hapus Jenis Masakan"
        message={`Apakah Anda yakin ingin menghapus masakan "${selectedDeleteCooking?.name}"?`}
      />

      <DeleteConfirmModal
        isOpen={deleteMenuOpen}
        onClose={() => setDeleteMenuOpen(false)}
        onConfirm={confirmDeleteMenu}
        loading={submitLoading}
        title="Hapus Menu Bawaan"
        message={`Apakah Anda yakin ingin menghapus menu bawaan "${selectedDeleteMenu?.name}"?`}
      />

      <DeleteConfirmModal
        isOpen={deleteAddonOpen}
        onClose={() => setDeleteAddonOpen(false)}
        onConfirm={confirmDeleteAddon}
        loading={submitLoading}
        title="Hapus Add-on"
        message={`Apakah Anda yakin ingin menghapus add-on "${selectedDeleteAddon?.name}"?`}
      />

      <AlertContainer alerts={alerts} removeAlert={removeAlert} />
    </div>
  );
}
