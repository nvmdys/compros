/** Kartu notifikasi tunggal — progress bar countdown + auto-close. */
import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

type AlertType = 'success' | 'error';

export interface AlertItem {
  id: string;
  type: AlertType;
  title: string;
  message: string;
}

interface Props {
  alert: AlertItem;
  onClose: () => void;
  duration?: number;
}

export function SingleAlert({
  alert,
  onClose,
  duration = 4000,
}: Props) {
  const [progress, setProgress] = useState(100);

  const isSuccess = alert.type === 'success';

  useEffect(() => {
    const interval = 50;
    const step = 100 / (duration / interval);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev - step;

        if (next <= 0) {
          clearInterval(timer);
          onClose();
          return 0;
        }

        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [duration, onClose]);

  return (
    <div className="w-80 bg-white shadow-lg rounded-xl border overflow-hidden">
      {/* HEADER */}
      <div className="flex items-start justify-between p-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              isSuccess ? 'bg-green-100' : 'bg-red-100'
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 size={18} className="text-green-600" />
            ) : (
              <AlertCircle size={18} className="text-red-600" />
            )}
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-900">
              {alert.title}
            </p>
            <p className="text-xs text-gray-500">
              {alert.message}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
        >
          <X size={16} />
        </button>
      </div>

      {/* PROGRESS BAR */}
      <div className="h-1 bg-gray-100">
        <div
          className={`h-full transition-all ${
            isSuccess ? 'bg-green-500' : 'bg-red-500'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}