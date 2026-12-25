import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-3 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1b2a4e] px-4 py-2 text-xs font-bold text-white shadow-[0_8px_24px_rgba(27,42,78,0.25)] dark:bg-[#382911] dark:text-[#ffc86b]"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#ffb648]" aria-hidden="true" />
      <span>حالت آفلاین · تغییرات پس از اتصال همگام می‌شوند</span>
    </div>
  );
}
