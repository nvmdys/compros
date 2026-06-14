import { useEffect, useState } from 'react';
import { supabaseAdmin as supabase } from '../../lib/supabase';
import { DataTable } from '../../components/admin/DataTable';
import { DataFormModal, FormField } from '../../components/admin/DataFormModal';
import { DeleteConfirmModal } from '../../components/admin/DeleteConfirmModal';
import { useAlertStack } from '../../components/admin/useAlertStack';
import { AlertContainer } from '../../components/admin/AlertContainer';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  rating: number;
  avatar_url: string;
}

export function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState({ name: '', role: '', content: '', rating: 5, avatar_url: '' });
  const [loading, setLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedDelete, setSelectedDelete] = useState<Testimonial | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const { alerts, pushAlert, removeAlert } = useAlertStack();

  const fetchTestimonials = async () => {
    const { data } = await supabase.from('testimonials').select('*').order('created_at', { ascending: true });
    if (data) setTestimonials(data);
  };

  useEffect(() => { fetchTestimonials(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', role: '', content: '', rating: 5, avatar_url: '' });
    setModalOpen(true);
  };

  const openEdit = (item: Testimonial) => {
    setEditing(item);
    setForm({ name: item.name, role: item.role, content: item.content, rating: item.rating, avatar_url: item.avatar_url });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.content.trim()) {
      pushAlert({
        type: 'error',
        title: 'Validasi gagal',
        message: 'Nama dan testimoni wajib diisi',
      });
      return;
    }

    setLoading(true);

    const { error } = editing
      ? await supabase
          .from('testimonials')
          .update(form)
          .eq('id', editing.id)
      : await supabase.from('testimonials').insert(form);

    setLoading(false);

    if (error) {
      pushAlert({
        type: 'error',
        title: 'Gagal menyimpan',
        message: error.message,
      });
      return;
    }

    setModalOpen(false);
    fetchTestimonials();

    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: editing
        ? 'Testimoni berhasil diperbarui'
        : 'Testimoni berhasil ditambahkan',
    });
  };

  const confirmDelete = async () => {
    if (!selectedDelete) return;

    setDeleteLoading(true);

    const { error } = await supabase
      .from('testimonials')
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
    fetchTestimonials();

    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: 'Testimoni berhasil dihapus',
    });
  };

  const handleDelete = (item: Testimonial) => {
    setSelectedDelete(item);
    setDeleteOpen(true);
  };

  const columns = [
    { key: 'name', label: 'Nama' },
    { key: 'role', label: 'Peran' },
    { key: 'content', label: 'Testimoni', render: (item: Testimonial) => (
      <span className="line-clamp-2">{item.content}</span>
    )},
    { key: 'rating', label: 'Rating', render: (item: Testimonial) => (
      <span className="text-amber-500 font-semibold">{item.rating}/5</span>
    )},
  ];

  return (
    <>
      <DataTable
        title="Testimoni"
        items={testimonials}
        columns={columns}
        onAdd={openAdd}
        onEdit={openEdit}
        onDelete={handleDelete}
        addLabel="Tambah Testimoni"
        getKey={(item) => item.id}
      />

      <DataFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Testimoni' : 'Tambah Testimoni'}
        onSubmit={handleSubmit}
        loading={loading}

        requiredFields={['name', 'content', 'rating']}
        formValues={form}
        onError={(msg) =>
          pushAlert({
            type: 'error',
            title: 'Validasi gagal',
            message: msg,
          })
        }
      >
        <FormField label="Nama" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required placeholder="Nama pelanggan" />
        <FormField label="Peran" value={form.role} onChange={(v) => setForm({ ...form, role: v })} required placeholder="Contoh: Pelanggan Qurban" />
        <FormField label="Testimoni" value={form.content} onChange={(v) => setForm({ ...form, content: v })} rows={4} required placeholder="Isi testimoni" />
        <FormField label="Rating (1-5)" value={String(form.rating)} onChange={(v) => setForm({ ...form, rating: Number(v) })} type="number" required />
      </DataFormModal>

      <DeleteConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Hapus Testimoni"
        message={`Apakah Anda yakin ingin menghapus testimoni "${selectedDelete?.name}"?`}
      />

      <AlertContainer
        alerts={alerts}
        removeAlert={removeAlert}
      />
    </>
  );
}
