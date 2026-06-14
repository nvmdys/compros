import { useEffect, useState } from 'react';
import { supabaseAdmin as supabase } from '../../lib/supabase';
import { DataTable } from '../../components/admin/DataTable';
import { DataFormModal, FormField } from '../../components/admin/DataFormModal';
import { DeleteConfirmModal } from '../../components/admin/DeleteConfirmModal';
import { useAlertStack } from '../../components/admin/useAlertStack';
import { AlertContainer } from '../../components/admin/AlertContainer';

interface Service {
  id: string;
  title: string;
  description: string;
  image_url: string;
}

export function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState({ title: '', description: '', image_url: '' });
  const [loading, setLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedDelete, setSelectedDelete] = useState<Service | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { alerts, pushAlert, removeAlert } = useAlertStack();

  const fetchServices = async () => {
    const { data } = await supabase.from('services').select('*').order('created_at', { ascending: true });
    if (data) setServices(data);
  };

  useEffect(() => { fetchServices(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ title: '', description: '', image_url: '' });
    setImageFile(null);
    setImagePreview(null);
    setModalOpen(true);
  };

  const openEdit = (item: Service) => {
    setEditing(item);
    setForm({ title: item.title, description: item.description, image_url: item.image_url });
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
      const filePath = `services/${fileName}`;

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
          .from('services')
          .update({
            ...payload,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editing.id)
      : await supabase.from('services').insert(payload);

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
    fetchServices();

    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: editing
        ? 'Data berhasil diperbarui'
        : 'Data berhasil ditambahkan',
    });
  };

  const confirmDelete = async () => {
    if (!selectedDelete) return;

    setDeleteLoading(true);

    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', selectedDelete.id);

    setDeleteLoading(false);
    setDeleteOpen(false);

    if (error) {
      pushAlert({
        type: 'error',
        title: 'Gagal menghapus',
        message: error.message,
      });
      return;
    }

    setSelectedDelete(null);
    fetchServices();

    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: 'Data berhasil dihapus',
    });
  };

  const handleDelete = (item: Service) => {
    setSelectedDelete(item);
    setDeleteOpen(true);
  };

  const columns = [
    { key: 'title', label: 'Judul' },
    { key: 'description', label: 'Deskripsi', render: (item: Service) => (
      <span className="line-clamp-2">{item.description}</span>
    )},
  ];

  return (
    <>
      <DataTable
        title="Layanan"
        items={services}
        columns={columns}
        onAdd={openAdd}
        onEdit={openEdit}
        onDelete={handleDelete}
        addLabel="Tambah Layanan"
        getKey={(item) => item.id}
      />

      <DataFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Layanan' : 'Tambah Layanan'}
        onSubmit={handleSubmit}
        loading={loading}
        requiredFields={['title', 'description', 'image_url']}
        formValues={form}
        onError={(msg) =>
          pushAlert({
            type: 'error',
            title: 'Validasi gagal',
            message: msg,
          })
        }
      >
        <FormField label="Judul" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required placeholder="Nama layanan" />
        <FormField label="Deskripsi" value={form.description} onChange={(v) => setForm({ ...form, description: v })} rows={4} required placeholder="Deskripsi layanan" />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Gambar Layanan</label>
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
      </DataFormModal>

      <DeleteConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Hapus Layanan"
        message={`Apakah Anda yakin ingin menghapus layanan "${selectedDelete?.title}"?`}
      />

      <AlertContainer
        alerts={alerts}
        removeAlert={removeAlert}
      />
    </>
  );
}
