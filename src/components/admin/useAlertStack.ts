/** Hook tumpukan notifikasi — push alert, auto-dismiss setelah 4 detik. */
import { useState } from 'react';
import { AlertItem } from './SingleAlert';

export function useAlertStack() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  const pushAlert = (alert: Omit<AlertItem, 'id'>) => {
    const id = crypto.randomUUID();

    setAlerts((prev) => [
      ...prev,
      { id, ...alert },
    ]);

    setTimeout(() => {
      setAlerts((prev) =>
        prev.filter((a) => a.id !== id)
      );
    }, 4000);
  };

  const removeAlert = (id: string) => {
    setAlerts((prev) =>
      prev.filter((a) => a.id !== id)
    );
  };

  return {
    alerts,
    pushAlert,
    removeAlert,
  };
}