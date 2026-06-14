import { useEffect, useState } from 'react';
import { supabaseAdmin as supabase } from '../../lib/supabase';
import { DataTable } from '../../components/admin/DataTable';
import { DataFormModal, FormField } from '../../components/admin/DataFormModal';
import { DeleteConfirmModal } from '../../components/admin/DeleteConfirmModal';
import { useAlertStack } from '../../components/admin/useAlertStack';
import { AlertContainer } from '../../components/admin/AlertContainer';

interface Blog {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  image_url: string;
  external_link: string; // Wajib di interface
  published: boolean;
}

export function BlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Blog | null>(null);
  const [form, setForm] = useState({ 
    title: '', 
    content: '', 
    excerpt: '', 
    image_url: '', 
    external_link: '', 
    published: false 
  });
  const [loading, setLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedDelete, setSelectedDelete] = useState<Blog | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { alerts, pushAlert, removeAlert } = useAlertStack();

  const fetchBlogs = async () => {
    const { data } = await supabase.from('blogs').select('*').order('created_at', { ascending: false });
    if (data) setBlogs(data);
  };

  useEffect(() => { fetchBlogs(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ 
      title: '', 
      content: '', 
      excerpt: '', 
      image_url: '', 
      external_link: '', 
      published: false 
    });
    setImageFile(null);
    setImagePreview(null);
    setModalOpen(true);
  };

  const openEdit = (item: Blog) => {
    setEditing(item);
    setForm({ 
      title: item.title, 
      content: item.content, 
      excerpt: item.excerpt, 
      image_url: item.image_url, 
      external_link: item.external_link || '', 
      published: item.published 
    });
    setImageFile(null);
    setImagePreview(item.image_url || null);
    setModalOpen(true);
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleSubmit = async () => {
    if (!form.external_link.trim()) {
      pushAlert({
        type: 'error',
        title: 'Validasi Gagal',
        message: 'Link artikel eksternal wajib diisi',
      });
      return;
    }

    if (!isValidUrl(form.external_link)) {
      pushAlert({
        type: 'error',
        title: 'Format Salah',
        message: 'Masukkan URL yang valid (contoh: https://...)',
      });
      return;
    }

    setLoading(true);

    let finalImageUrl = form.image_url;

    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `blogs/${fileName}`;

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

    try {
      const { error } = editing
        ? await supabase
            .from('blogs')
            .update({
              ...payload,
              updated_at: new Date().toISOString(),
            })
            .eq('id', editing.id)
        : await supabase.from('blogs').insert(payload);

      if (error) {
        pushAlert({
          type: 'error',
          title: 'Gagal',
          message: error.message,
        });
        return;
      }

      setModalOpen(false);
      fetchBlogs();

      pushAlert({
        type: 'success',
        title: 'Berhasil',
        message: editing
          ? 'Blog berhasil diperbarui'
          : 'Blog berhasil ditambahkan',
      });
    } catch (error) {
      pushAlert({
        type: 'error',
        title: 'Error',
        message: 'Terjadi kesalahan tidak terduga',
      });
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!selectedDelete) return;

    setDeleteLoading(true);

    const { error } = await supabase
      .from('blogs')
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

    fetchBlogs();

    pushAlert({
      type: 'success',
      title: 'Berhasil',
      message: 'Blog berhasil dihapus',
    });
  };

  const handleDelete = (item: Blog) => {
    setSelectedDelete(item);
    setDeleteOpen(true);
  };

  const columns = [
    { key: 'title', label: 'Judul' },
    { key: 'excerpt', label: 'Ringkasan', render: (item: Blog) => (
      <span className="line-clamp-2">{item.excerpt}</span>
    )},
    { key: 'external_link', label: 'Link Tujuan', render: (item: Blog) => (
      <a 
        href={item.external_link} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="text-xs text-blue-600 hover:underline truncate max-w-[200px] block"
      >
        {item.external_link}
      </a>
    )},
    { key: 'published', label: 'Status', render: (item: Blog) => (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${item.published ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
        {item.published ? 'Published' : 'Draft'}
      </span>
    )},
  ];

  return (
    <>
      <DataTable
        title="Blog (Redirect Eksternal)"
        items={blogs}
        columns={columns}
        onAdd={openAdd}
        onEdit={openEdit}
        onDelete={handleDelete}
        addLabel="Tambah Blog"
        getKey={(item) => item.id}
      />

      <DataFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Blog' : 'Tambah Blog Baru'}
        onSubmit={handleSubmit}
        loading={loading}
        requiredFields={[
          'title',
          'external_link',
          'excerpt',
          'image_url',
        ]}
        formValues={form}
        onError={(msg) =>
          pushAlert({
            type: 'error',
            title: 'Validasi gagal',
            message: msg,
          })
        }
      >
        <FormField 
          label="Judul Artikel" 
          value={form.title} 
          onChange={(v) => setForm({ ...form, title: v })} 
          required 
          placeholder="Contoh: Tips Memilih Hewan Qurban" 
        />
        
        <FormField 
          label="Link Artikel Eksternal (Wajib)" 
          value={form.external_link} 
          onChange={(v) => setForm({ ...form, external_link: v })} 
          required 
          placeholder="https://link-artikel.com/contoh-artikel" 
        />

        <FormField 
          label="Ringkasan Artikel" 
          value={form.excerpt} 
          onChange={(v) => setForm({ ...form, excerpt: v })} 
          rows={2} 
          required
          placeholder="Ringkasan singkat yang muncul di kartu" 
        />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Gambar Cover Blog</label>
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
        
        <div className="flex items-center gap-2 mt-4 pt-2 border-t">
          <input
            type="checkbox"
            id="published"
            checked={form.published}
            onChange={(e) => setForm({ ...form, published: e.target.checked })}
            className="w-4 h-4 text-[#D32F2F] border-gray-300 rounded focus:ring-[#D32F2F] cursor-pointer"
          />
          <label htmlFor="published" className="text-sm font-medium text-gray-700 cursor-pointer">
            Tampilkan di Halaman Utama (Publish)
          </label>
        </div>
      </DataFormModal>

      <DeleteConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Hapus Blog"
        message={`Apakah Anda yakin ingin menghapus blog "${selectedDelete?.title}"?`}
      />
      <AlertContainer
        alerts={alerts}
        removeAlert={removeAlert}
      />
    </>
  );
}