import { useEffect, useState } from 'react';
import { supabaseAdmin as supabase } from '../../lib/supabase';
import { DataTable } from '../../components/admin/DataTable';
import { DataFormModal, FormField } from '../../components/admin/DataFormModal';
import { DeleteConfirmModal } from '../../components/admin/DeleteConfirmModal';
import { useAlertStack } from '../../components/admin/useAlertStack';
import { AlertContainer } from '../../components/admin/AlertContainer';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
}

export function FAQsPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FAQ | null>(null);
  const [form, setForm] = useState({ question: '', answer: '', sort_order: 0 });
  const [loading, setLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedDelete, setSelectedDelete] = useState<FAQ | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const { alerts, pushAlert, removeAlert } = useAlertStack();

  const fetchFaqs = async () => {
    const { data } = await supabase.from('faqs').select('*').order('sort_order', { ascending: true });
    if (data) setFaqs(data);
  };

  useEffect(() => { fetchFaqs(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ question: '', answer: '', sort_order: faqs.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (item: FAQ) => {
    setEditing(item);
    setForm({ question: item.question, answer: item.answer, sort_order: item.sort_order });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    setLoading(true);

    const { error } = editing
      ? await supabase
          .from('faqs')
          .update(form)
          .eq('id', editing.id)
      : await supabase.from('faqs').insert(form);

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
    fetchFaqs();

    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: editing
        ? 'FAQ berhasil diperbarui'
        : 'FAQ berhasil ditambahkan',
    });
  };

  const confirmDelete = async () => {
    if (!selectedDelete) return;

    setDeleteLoading(true);

    const { error } = await supabase
      .from('faqs')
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

    fetchFaqs();

    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: 'FAQ berhasil dihapus',
    });
  };

  const handleDelete = (item: FAQ) => {
    setSelectedDelete(item);
    setDeleteOpen(true);
  };

  const columns = [
    { key: 'question', label: 'Pertanyaan' },
    { key: 'answer', label: 'Jawaban', render: (item: FAQ) => (
      <span className="line-clamp-2">{item.answer}</span>
    )},
    { key: 'sort_order', label: 'Urutan' },
  ];

  return (
    <>
      <DataTable
        title="FAQ"
        items={faqs}
        columns={columns}
        onAdd={openAdd}
        onEdit={openEdit}
        onDelete={handleDelete}
        addLabel="Tambah FAQ"
        getKey={(item) => item.id}
      />

      <DataFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit FAQ' : 'Tambah FAQ'}
        onSubmit={handleSubmit}
        loading={loading}
        requiredFields={['question', 'answer', 'sort_order']}
        formValues={form}
        onError={(msg) =>
          pushAlert({
            type: 'error',
            title: 'Validasi gagal',
            message: msg,
          })
        }
      >
        <FormField label="Pertanyaan" value={form.question} onChange={(v) => setForm({ ...form, question: v })} required placeholder="Tulis pertanyaan" />
        <FormField label="Jawaban" value={form.answer} onChange={(v) => setForm({ ...form, answer: v })} rows={4} required placeholder="Tulis jawaban" />
        <FormField label="Urutan" value={String(form.sort_order)} onChange={(v) => setForm({ ...form, sort_order: Number(v) })} type="number" required />
      </DataFormModal>

      <DeleteConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Hapus FAQ"
        message={`Apakah Anda yakin ingin menghapus FAQ "${selectedDelete?.question}"?`}
      />

      <AlertContainer
        alerts={alerts}
        removeAlert={removeAlert}
      />
    </>
  );
}
