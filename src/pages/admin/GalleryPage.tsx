import { useEffect, useState } from 'react';
import { supabaseAdmin as supabase } from '../../lib/supabase';
import { DataTable } from '../../components/admin/DataTable';
import { DataFormModal, FormField } from '../../components/admin/DataFormModal';
import { DeleteConfirmModal } from '../../components/admin/DeleteConfirmModal';
import { useAlertStack } from '../../components/admin/useAlertStack';
import { AlertContainer } from '../../components/admin/AlertContainer';

interface GalleryImage {
  id: string;
  title: string;
  image_url: string;
  category: string;
}

export function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryImage | null>(null);
  const [form, setForm] = useState({ title: '', image_url: '', category: 'general' });
  const [loading, setLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedDelete, setSelectedDelete] = useState<GalleryImage | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { alerts, pushAlert, removeAlert } = useAlertStack();

  const fetchImages = async () => {
    const { data } = await supabase.from('gallery_images').select('*').order('created_at', { ascending: true });
    if (data) setImages(data);
  };

  useEffect(() => { fetchImages(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ title: '', image_url: '', category: 'general' });
    setImageFile(null);
    setImagePreview(null);
    setModalOpen(true);
  };

  const openEdit = (item: GalleryImage) => {
    setEditing(item);
    setForm({ title: item.title, image_url: item.image_url, category: item.category });
    setImageFile(null);
    setImagePreview(item.image_url || null);
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    setLoading(true);

    let finalImageUrl = form.image_url;

    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `gallery/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('public-assets')
        .upload(filePath, imageFile, { cacheControl: '3600', upsert: true });

      if (uploadError) {
        setLoading(false);
        pushAlert({ type: 'error', title: 'Gagal Upload', message: uploadError.message });
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('public-assets')
        .getPublicUrl(filePath);

      finalImageUrl = publicUrl;
    }

    const payload = { ...form, image_url: finalImageUrl };

    const { error } = editing
      ? await supabase
          .from('gallery_images')
          .update(payload)
          .eq('id', editing.id)
      : await supabase.from('gallery_images').insert(payload);

    setLoading(false);

    if (error) {
      pushAlert({
        type: 'error',
        title: 'Gagal',
        message: error.message,
      });
      return;
    }

    setModalOpen(false);
    fetchImages();

    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: editing
        ? 'Gambar berhasil diperbarui'
        : 'Gambar berhasil ditambahkan',
    });
  };

  const confirmDelete = async () => {
    if (!selectedDelete) return;

    setDeleteLoading(true);

    const { error } = await supabase
      .from('gallery_images')
      .delete()
      .eq('id', selectedDelete.id);

    setDeleteLoading(false);
    setDeleteOpen(false);
    setSelectedDelete(null);

    if (error) {
      pushAlert({
        type: 'error',
        title: 'Gagal menghapus',
        message: error.message,
      });
      return;
    }

    fetchImages();

    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: 'Gambar berhasil dihapus',
    });
  };

  const handleDelete = (item: GalleryImage) => {
    setSelectedDelete(item);
    setDeleteOpen(true);
  };

  const columns = [
    { key: 'image_url', label: 'Gambar', render: (item: GalleryImage) => (
      <img src={item.image_url} alt={item.title} className="w-12 h-12 rounded-lg object-cover" />
    )},
    { key: 'title', label: 'Judul' },
    { key: 'category', label: 'Kategori', render: (item: GalleryImage) => (
      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-600 capitalize">{item.category}</span>
    )},
  ];

  return (
    <>
      <DataTable
        title="Galeri"
        items={images}
        columns={columns}
        onAdd={openAdd}
        onEdit={openEdit}
        onDelete={handleDelete}
        addLabel="Tambah Gambar"
        getKey={(item) => item.id}
      />

      <DataFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Gambar' : 'Tambah Gambar'}
        onSubmit={handleSubmit}
        loading={loading}
        requiredFields={['title', 'image_url', 'category']}
        formValues={form}
        onError={(msg) =>
          pushAlert({
            type: 'error',
            title: 'Validasi gagal',
            message: msg,
          })
        }
      >
        <FormField label="Judul" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required placeholder="Judul gambar" />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Gambar Galeri</label>
          <div className="flex items-center gap-4">
            {imagePreview ? (
              <div className="relative w-20 h-20 rounded-lg border border-gray-200 overflow-hidden bg-gray-50 flex-shrink-0">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setImageFile(null); setImagePreview(''); setForm({ ...form, image_url: '' }); }}
                  className="absolute top-1 right-1 bg-white/80 rounded-full p-0.5 text-gray-700 hover:text-red-600"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
            ) : (
              <div className="w-20 h-20 rounded-lg border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center flex-shrink-0 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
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
                    setForm({ ...form, image_url: 'pending-upload' });
                    const reader = new FileReader();
                    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#D32F2F]/10 file:text-[#D32F2F] hover:file:bg-[#D32F2F]/20 transition-colors"
              />
            </div>
          </div>
        </div>

        <FormField label="Kategori" value={form.category} onChange={(v) => setForm({ ...form, category: v })} required placeholder="farm, animals, process, dll." />
      </DataFormModal>

      <DeleteConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Hapus Gambar"
        message={`Apakah Anda yakin ingin menghapus gambar "${selectedDelete?.title}"?`}
      />

      <AlertContainer
        alerts={alerts}
        removeAlert={removeAlert}
      />
    </>
  );
}
