import {
  FolderPlus,
  Heart,
  Home,
  Library,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { BrandingConfig, NavView, Playlist } from '../types/music';
import { BrandMark } from './BrandMark';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  branding: BrandingConfig;
  t: Translations;
  playlists: Playlist[];
  likedCount: number;
  selectedPlaylistId: string | null;
  onOpenPlaylist: (id: string) => void;
  onOpenLiked: () => void;
  onCreatePlaylist: () => void;
  onImportLocalAudio: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  branding,
  t,
  playlists,
  likedCount,
  selectedPlaylistId,
  onOpenPlaylist,
  onOpenLiked,
  onCreatePlaylist,
  onImportLocalAudio,
}: SidebarProps) {
  const navItems: { id: NavView; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'search', label: t.search, icon: Search },
    { id: 'library', label: t.library, icon: Library },
  ];

  return (
    <aside className="hidden lg:flex h-full w-64 shrink-0 flex-col gap-3">
      {/* Main Nav Sections */}
      <div className="glass-panel rounded-2xl p-4 space-y-4">
        <button
          type="button"
          onClick={() => onSelectView('home')}
          className="flex items-center gap-3 px-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] rounded-lg"
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          <span className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap truncate">
            {branding.appName || 'Alok'}
          </span>
        </button>

        <nav className="space-y-1" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`flex w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon
                  className="h-5 w-5 shrink-0"
                  style={{ color: active ? 'var(--accent)' : undefined }}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Playlists & Local Files */}
      <div className="glass-panel flex min-h-0 flex-1 flex-col rounded-2xl p-3">
        <div className="mb-2 flex items-center justify-between px-2 pt-1">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {t.playlists}
          </span>
          <button
            type="button"
            onClick={onCreatePlaylist}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            title={t.newPlaylist}
            aria-label={t.newPlaylist}
          >
            <FolderPlus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          <button
            type="button"
            onClick={onOpenLiked}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
              activeView === 'library' && selectedPlaylistId === '__liked__'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-semibold'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span className="flex items-center gap-3 truncate">
              <Heart
                className="h-4 w-4 shrink-0"
                style={{ color: 'var(--accent)', fill: 'var(--accent)' }}
              />
              <span className="truncate">{t.likedSongs}</span>
            </span>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {likedCount}
            </span>
          </button>

          {playlists.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => onOpenPlaylist(pl.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
                activeView === 'library' && selectedPlaylistId === pl.id
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span className="flex items-center gap-3 truncate">
                <Sparkles className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                <span className="truncate">{pl.name}</span>
              </span>
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                {pl.trackIds.length}
              </span>
            </button>
          ))}
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-3 mt-2 space-y-2">
          <button
            type="button"
            onClick={onImportLocalAudio}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
            Local Files
          </button>
          <p
            className="px-1 text-center text-[11px] text-[var(--text-muted)] truncate"
            title={branding.creatorName}
          >
            {branding.creatorName || 'alokkumar02012@gmail.com'}
          </p>
        </div>
      </div>
    </aside>
  );
}
