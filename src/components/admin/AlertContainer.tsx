/** Container notifikasi — tampilkan tumpukan alert di pojok kanan atas. */

import { SingleAlert, AlertItem } from './SingleAlert';

interface AlertContainerProps {
  alerts: AlertItem[];
  removeAlert: (id: string) => void;
}

export function AlertContainer({ alerts, removeAlert }: AlertContainerProps) {
  return (
    <div className="fixed top-6 right-6 z-[60] space-y-3">
      {alerts.map((alert) => (
        <SingleAlert
          key={alert.id}
          alert={alert}
          onClose={() => removeAlert(alert.id)}
        />
      ))}
    </div>
  );
}