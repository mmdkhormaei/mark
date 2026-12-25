import { Home, Trophy, BookOpen, Users } from 'lucide-react';

export type NavTab = 'home' | 'matches' | 'rules' | 'profile';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'خانه', icon: Home },
  { id: 'matches', label: 'بازی‌ها', icon: Trophy },
  { id: 'rules', label: 'قوانین', icon: BookOpen },
  { id: 'profile', label: 'معرفی ما', icon: Users },
];

export function BottomNav({ activeTab, onSelect }: BottomNavProps) {
  return (
    <nav
      aria-label="ناوبری اصلی"
      className="fixed bottom-3 right-1/2 z-40 grid w-[min(744px,calc(100%-24px))] translate-x-1/2 grid-cols-4 gap-1 rounded-full bg-white p-[5px] shadow-[0_8px_24px_rgba(27,42,78,0.12)] transition-colors dark:border dark:border-[#2a385c] dark:bg-[#18213a] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
      style={{ paddingBottom: 'max(5px, env(safe-area-inset-bottom))' }}
    >
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex min-h-[54px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[11px] font-bold transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b3fd6] sm:text-xs ${
              isActive
                ? 'bg-[#5b3fd6] text-white dark:bg-[#745bff]'
                : 'text-[#646b84] hover:bg-[#f4f1ff] hover:text-[#4b2fc9] dark:text-[#93a0bf] dark:hover:bg-[#222e4d] dark:hover:text-[#f0f3ff]'
            }`}
          >
            <Icon className="h-[20px] w-[20px]" strokeWidth={isActive ? 2.3 : 2} aria-hidden="true" />
            <span className="truncate whitespace-nowrap">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
