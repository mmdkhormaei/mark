import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
  showLabel?: boolean;
}

export function ThemeToggle({ isDark, onToggle, showLabel = false }: ThemeToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
      aria-pressed={isDark}
      className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[16px] border border-[#dde1ec] bg-white text-[#1b2a4e] transition-colors hover:bg-[#f9fafd] dark:border-[#2a385c] dark:bg-[#18213a] dark:text-[#f0f3ff] dark:hover:bg-[#212c4b] ${
        showLabel ? 'w-full px-4 text-sm font-bold' : 'w-[44px] px-0'
      }`}
    >
      {isDark ? (
        <Sun className="h-[19px] w-[19px] text-[#ffc86b]" aria-hidden="true" />
      ) : (
        <Moon className="h-[19px] w-[19px] text-[#5b3fd6]" aria-hidden="true" />
      )}
      {showLabel && <span>{isDark ? 'فعال‌سازی تم روشن' : 'فعال‌سازی تم تاریک'}</span>}
    </button>
  );
}
