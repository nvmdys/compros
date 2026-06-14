/** Modal form reusable untuk tambah/edit data — validasi field wajib + animasi Framer Motion. */
import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Pencil } from 'lucide-react';


interface DataFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  onSubmit: () => void;
  submitLabel?: string;
  loading?: boolean;
  requiredFields?: string[];
  formValues: Record<string, any>;
  onError?: (message: string) => void;
}

export function DataFormModal({ isOpen, onClose, title, children, onSubmit, submitLabel, loading, requiredFields = [], formValues = {}, onError, }: DataFormModalProps) {
  const validate = () => {
    for (const field of requiredFields) {
      const value = formValues[field];

      if (
        value === undefined ||
        value === null ||
        String(value).trim() === ''
      ) {
        onError?.(`Field "${field}" tidak boleh kosong`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = () => {
    const ok = validate();
    if (!ok) return;

    onSubmit();
  };
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                {title.toLowerCase().includes('edit') ? (
                  <Pencil size={35} className="text-blue-600 p-1.5 rounded-full bg-blue-50 flex items-center justify-center" />
                ) : (
                  <Plus size={35} className="text-emerald-600 p-1.5 rounded-full bg-emerald-50 flex items-center justify-center" />
                )}

                <h2 className="text-lg font-bold text-gray-900">
                  {title}
                </h2>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {children}
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#D32F2F] rounded-lg hover:bg-[#B71C1C] transition-colors disabled:opacity-50"
              >
                {loading ? 'Menyimpan...' : (submitLabel ?? 'Simpan')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  error?: string;
}

export function FormField({ label, value, onChange, type = 'text', placeholder, required, rows, error }: FormFieldProps) {
  const baseClasses = `
    w-full px-4 py-2.5 rounded-lg border outline-none transition-all text-sm
    ${
      error
        ? 'border-red-500 focus:ring-2 focus:ring-red-200 focus:border-red-500'
        : 'border-gray-200 focus:border-[#D32F2F] focus:ring-2 focus:ring-[#D32F2F]/20'
    }
  `;

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {rows ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          rows={rows}
          className={`${baseClasses} resize-none`}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className={baseClasses}
        />
      )}

      {error && (
        <p className="text-xs text-red-500 mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
