import { Home, Library, Search } from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { NavView } from '../types/music';

interface MobileBottomNavProps {
  activeView: NavView;
  t: Translations;
  onSelectView: (view: NavView) => void;
}

export function MobileBottomNav({
  activeView,
  t,
  onSelectView,
}: MobileBottomNavProps) {
  const tabs: Array<{ id: NavView; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'search', label: t.search, icon: Search },
    { id: 'library', label: 'Your Library', icon: Library },
  ];

  return (
    <nav
      className="glass-panel lg:hidden relative z-20 flex shrink-0 items-center justify-around rounded-2xl px-1 pt-1.5 pb-1.5 safe-bottom"
      aria-label="Mobile navigation"
    >
      {tabs.map((item) => {
        const Icon = item.icon;
        const active = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectView(item.id)}
            className="flex min-h-[46px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 transition-colors active:scale-95"
            style={{ color: active ? 'var(--accent)' : 'var(--text-muted)' }}
          >
            <Icon className="h-5 w-5" />
            <span className="text-[10px] font-medium whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
