import { useState } from 'react';
import {
  Bluetooth,
  CheckCircle2,
  HardDrive,
  Laptop,
  Lock,
  Mic,
  Plus,
  Sliders,
  Smartphone,
  Speaker,
  Trash2,
  X,
} from 'lucide-react';
import { LANGUAGES, type Translations } from '../data/i18n';
import { THEME_LIST } from '../data/themes';
import type {
  AppSettings,
  AudioQuality,
  LanguageCode,
  ThemeId,
} from '../types/music';

interface SettingsViewProps {
  t: Translations;
  settings: AppSettings;
  storageBytes: number;
  downloadsCount: number;
  playlistsCount: number;
  likedCount: number;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearCache: () => void;
  onClearDownloads: () => void;
  onRequestClearData: () => void;
  onOpenEqualizer: () => void;
  onOpenConnect: () => void;
  onNotify: (msg: string) => void;
}

const STREAM_QUALITY_OPTIONS: { id: AudioQuality; label: string }[] = [
  { id: 'auto', label: 'Automatic' },
  { id: 'low', label: 'Low (24 kbps)' },
  { id: 'normal', label: 'Normal (96 kbps)' },
  { id: 'high', label: 'High (160 kbps)' },
  { id: 'very_high', label: 'Very High (320 kbps)' },
  { id: 'lossless', label: 'Lossless (24-bit/44.1 kHz FLAC)' },
];

const DOWNLOAD_QUALITY_OPTIONS: { id: AudioQuality; label: string }[] = [
  { id: 'normal', label: 'Normal (96 kbps)' },
  { id: 'high', label: 'High (160 kbps)' },
  { id: 'very_high', label: 'Very High (320 kbps)' },
];

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

const ABOUT_DOCS: Record<string, { title: string; body: string }> = {
  privacy: {
    title: 'Privacy Policy',
    body: 'Alok stores your playlists, likes, listening history, and playback preferences locally in your browser. Nothing is sold to third parties. Live catalog lookups and synced lyrics use public endpoints.',
  },
  terms: {
    title: 'Terms & Conditions',
    body: 'Alok is a personal web music player created by alokkumar02012@gmail.com. Use it in accordance with applicable copyright and streaming service terms in your region.',
  },
  licenses: {
    title: 'Licenses',
    body: 'Audio previews, album metadata, and lyrics belong to their respective rights holders. Embedded streams follow provider playback rules.',
  },
  support: {
    title: 'Support',
    body: 'For feedback or help with Alok, contact the creator at alokkumar02012@gmail.com.',
  },
  oss: {
    title: 'Open Source Licenses',
    body: 'Built with React, Vite, Tailwind CSS, Lucide Icons, Express, and Web Audio API.',
  },
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 py-2.5 cursor-pointer">
      <div className="min-w-0">
        <div className="text-sm font-medium text-[var(--text-primary)]">{label}</div>
        {hint && <div className="text-xs text-[var(--text-muted)]">{hint}</div>}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4.5 w-4.5 shrink-0 accent-[var(--accent)]"
      />
    </label>
  );
}

export function SettingsView({
  t,
  settings,
  storageBytes,
  downloadsCount,
  playlistsCount,
  likedCount,
  onUpdateSettings,
  onClearCache,
  onClearDownloads,
  onRequestClearData,
  onOpenEqualizer,
  onOpenConnect,
  onNotify,
}: SettingsViewProps) {
  const [blockInput, setBlockInput] = useState('');
  const [aboutModalKey, setAboutModalKey] = useState<string | null>(null);

  const handleAddBlocked = () => {
    const clean = blockInput.trim();
    if (!clean) return;
    if (settings.blockedUsers.some((u) => u.toLowerCase() === clean.toLowerCase())) {
      setBlockInput('');
      return;
    }
    onUpdateSettings({ blockedUsers: [...settings.blockedUsers, clean] });
    setBlockInput('');
    onNotify(`Blocked ${clean}`);
  };

  const activeDoc = aboutModalKey ? ABOUT_DOCS[aboutModalKey] : null;
  const cacheEstimate = Math.max(0, Math.round(storageBytes * 0.35));

  return (
    <div className="space-y-6 pb-12 max-w-3xl">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
        Settings
      </h1>

      {/* A. Account */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Account
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
            <Lock className="h-3 w-3" />
            Locked
          </span>
        </div>
        <div className="divide-y divide-[var(--border-subtle)]/50">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <span className="text-xs text-[var(--text-muted)]">App name</span>
            <span className="text-sm font-semibold text-[var(--text-primary)]">Alok</span>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <span className="text-xs text-[var(--text-muted)]">Username</span>
            <span className="text-sm font-medium text-[var(--text-primary)]">@alok</span>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <span className="text-xs text-[var(--text-muted)]">Email</span>
            <span className="truncate text-sm font-medium text-[var(--text-primary)]">
              alokkumar02012@gmail.com
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <span className="text-xs text-[var(--text-muted)]">Password management</span>
            <span className="text-xs text-[var(--text-secondary)]">Managed on this device</span>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <span className="text-xs text-[var(--text-muted)]">Access</span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Free · Ad-Free Listening
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenConnect}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            Manage devices
          </button>
          <button
            type="button"
            onClick={() => onNotify('This app runs locally on your browser — no remote sign-out needed.')}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          >
            Sign out
          </button>
        </div>
      </section>

      {/* B. Data Saver */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-2">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Data Saver
        </h2>
        <ToggleRow
          label="Data Saver"
          hint="Lowers audio quality, disables Canvas, and turns off video playback"
          checked={settings.dataSaver}
          onChange={(enabled) =>
            onUpdateSettings(
              enabled
                ? {
                    dataSaver: true,
                    streamingQuality: 'low',
                    mobileStreamingQuality: 'low',
                    losslessAudio: false,
                    animatedCanvas: false,
                    musicVideos: false,
                    podcastVideos: false,
                  }
                : {
                    dataSaver: false,
                    streamingQuality: 'auto',
                    mobileStreamingQuality: 'normal',
                    animatedCanvas: true,
                  }
            )
          }
        />
        <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-center">
            <div className="font-semibold text-[var(--text-primary)]">Audio</div>
            <div className="text-[var(--text-muted)]">
              {settings.dataSaver ? 'Low (24 kbps)' : 'Standard'}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-center">
            <div className="font-semibold text-[var(--text-primary)]">Canvas</div>
            <div className="text-[var(--text-muted)]">
              {settings.animatedCanvas ? 'On' : 'Off'}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-center">
            <div className="font-semibold text-[var(--text-primary)]">Video</div>
            <div className="text-[var(--text-muted)]">
              {settings.musicVideos || settings.podcastVideos ? 'Allowed' : 'Saved'}
            </div>
          </div>
        </div>
      </section>

      {/* C. Playback */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Playback
          </h2>
          <button
            type="button"
            onClick={onOpenEqualizer}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            <Sliders className="h-3.5 w-3.5 text-[var(--accent)]" />
            Equalizer
          </button>
        </div>

        <label className="block space-y-2">
          <div className="flex justify-between text-xs text-[var(--text-secondary)]">
            <span>Crossfade</span>
            <span className="font-mono-num">{settings.crossfadeSeconds}s</span>
          </div>
          <input
            type="range"
            min={0}
            max={12}
            step={1}
            value={settings.crossfadeSeconds}
            onChange={(e) => onUpdateSettings({ crossfadeSeconds: Number(e.target.value) })}
            className="sonora-range w-full"
          />
        </label>

        <label className="block space-y-2">
          <div className="flex justify-between text-xs text-[var(--text-secondary)]">
            <span>Audio balance (Left / Right)</span>
            <span className="font-mono-num">
              {settings.audioBalance === 0
                ? 'Center'
                : settings.audioBalance < 0
                ? `L ${Math.round(Math.abs(settings.audioBalance) * 100)}%`
                : `R ${Math.round(settings.audioBalance * 100)}%`}
            </span>
          </div>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.1}
            value={settings.audioBalance}
            onChange={(e) => onUpdateSettings({ audioBalance: Number(e.target.value) })}
            className="sonora-range w-full"
          />
        </label>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Playback speed
          </span>
          <div className="flex flex-wrap gap-2">
            {SPEED_OPTIONS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => onUpdateSettings({ playbackSpeed: sp })}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold tabular-nums ${
                  settings.playbackSpeed === sp
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]/50">
          <ToggleRow
            label="Autoplay"
            hint="Keep playing similar songs when your queue ends"
            checked={settings.autoplay}
            onChange={(v) => onUpdateSettings({ autoplay: v })}
          />
          <ToggleRow
            label="Gapless playback"
            checked={settings.gaplessPlayback}
            onChange={(v) => onUpdateSettings({ gaplessPlayback: v })}
          />
          <ToggleRow
            label="Automix"
            hint="Smooth transitions between songs"
            checked={settings.automix}
            onChange={(v) => onUpdateSettings({ automix: v })}
          />
          <ToggleRow
            label="Mono audio"
            hint="Combine left and right channels into one"
            checked={settings.monoAudio}
            onChange={(v) => onUpdateSettings({ monoAudio: v })}
          />
          <ToggleRow
            label="Normalize volume"
            hint="Keep consistent loudness across tracks"
            checked={settings.normalizeVolume}
            onChange={(v) => onUpdateSettings({ normalizeVolume: v })}
          />
        </div>
      </section>

      {/* D. Audio Quality */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Audio Quality
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Streaming quality
            </span>
            <select
              value={settings.streamingQuality}
              onChange={(e) => {
                const q = e.target.value as AudioQuality;
                onUpdateSettings({
                  streamingQuality: q,
                  losslessAudio: q === 'lossless' ? true : settings.losslessAudio,
                });
              }}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              {STREAM_QUALITY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Download quality
            </span>
            <select
              value={settings.downloadQuality}
              onChange={(e) =>
                onUpdateSettings({ downloadQuality: e.target.value as AudioQuality })
              }
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              {DOWNLOAD_QUALITY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Wi-Fi streaming quality
            </span>
            <select
              value={settings.wifiStreamingQuality}
              onChange={(e) =>
                onUpdateSettings({ wifiStreamingQuality: e.target.value as AudioQuality })
              }
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              {STREAM_QUALITY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Mobile data streaming quality
            </span>
            <select
              value={settings.mobileStreamingQuality}
              onChange={(e) =>
                onUpdateSettings({ mobileStreamingQuality: e.target.value as AudioQuality })
              }
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              {STREAM_QUALITY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]/50">
          <ToggleRow
            label="Download using mobile data"
            hint="Allow saving tracks when not on Wi-Fi"
            checked={settings.downloadOnMobileData}
            onChange={(v) => onUpdateSettings({ downloadOnMobileData: v })}
          />
          <ToggleRow
            label="Volume normalization"
            hint="Balance volume levels across different albums"
            checked={settings.normalizeVolume}
            onChange={(v) => onUpdateSettings({ normalizeVolume: v })}
          />
          <ToggleRow
            label="Lossless audio"
            hint="Up to 24-bit/44.1 kHz FLAC when available"
            checked={settings.losslessAudio}
            onChange={(v) => onUpdateSettings({ losslessAudio: v })}
          />
        </div>
      </section>

      {/* E. Privacy & Social */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Privacy & Social
        </h2>
        <div className="divide-y divide-[var(--border-subtle)]/50">
          <ToggleRow
            label="Private session"
            hint="Listen privately without saving to listening history"
            checked={settings.privateSession}
            onChange={(v) => onUpdateSettings({ privateSession: v })}
          />
          <ToggleRow
            label="Listening activity"
            hint="Share what you play on your profile"
            checked={settings.shareListeningActivity}
            onChange={(v) => onUpdateSettings({ shareListeningActivity: v })}
          />
          <ToggleRow
            label="Recently played artists"
            hint="Show recently played artists on your profile"
            checked={settings.showRecentArtists}
            onChange={(v) => onUpdateSettings({ showRecentArtists: v })}
          />
          <ToggleRow
            label="Public playlists by default"
            hint="Publish newly created playlists to your profile"
            checked={settings.publicPlaylistsByDefault}
            onChange={(v) => onUpdateSettings({ publicPlaylistsByDefault: v })}
          />
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Profile visibility
          </span>
          <select
            value={settings.profileVisibility}
            onChange={(e) =>
              onUpdateSettings({
                profileVisibility: e.target.value as 'public' | 'friends' | 'private',
              })
            }
            className="w-full sm:w-64 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            <option value="public">Public</option>
            <option value="friends">Followers only</option>
            <option value="private">Private</option>
          </select>
        </label>

        {/* Block Users */}
        <div className="space-y-2 pt-1">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Blocked users
          </span>
          <div className="flex gap-2">
            <input
              type="text"
              value={blockInput}
              onChange={(e) => setBlockInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddBlocked()}
              placeholder="Enter handle or name to block…"
              className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddBlocked}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Block
            </button>
          </div>
          {settings.blockedUsers.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {settings.blockedUsers.map((user) => (
                <span
                  key={user}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--text-primary)]"
                >
                  {user}
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        blockedUsers: settings.blockedUsers.filter((u) => u !== user),
                      })
                    }
                    className="text-[var(--text-muted)] hover:text-red-400"
                    aria-label={`Unblock ${user}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
          Followers & social sharing: Manage who sees your listening activity and copy share links directly from your Profile or playlists.
        </div>
      </section>

      {/* F. Notifications */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-2">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Notifications
        </h2>
        <div className="divide-y divide-[var(--border-subtle)]/50">
          <ToggleRow
            label="Enable notifications"
            hint="Master switch for in-app alerts"
            checked={settings.notificationsEnabled}
            onChange={(v) => onUpdateSettings({ notificationsEnabled: v })}
          />
          <ToggleRow
            label="New music"
            checked={settings.notifNewMusic}
            onChange={(v) => onUpdateSettings({ notifNewMusic: v })}
          />
          <ToggleRow
            label="New releases"
            checked={settings.notifNewReleases}
            onChange={(v) => onUpdateSettings({ notifNewReleases: v })}
          />
          <ToggleRow
            label="Playlist updates"
            checked={settings.notifPlaylistUpdates}
            onChange={(v) => onUpdateSettings({ notifPlaylistUpdates: v })}
          />
          <ToggleRow
            label="Artist updates"
            checked={settings.notifArtistUpdates}
            onChange={(v) => onUpdateSettings({ notifArtistUpdates: v })}
          />
          <ToggleRow
            label="Podcast updates"
            checked={settings.notifPodcastUpdates}
            onChange={(v) => onUpdateSettings({ notifPodcastUpdates: v })}
          />
          <ToggleRow
            label="Recommendations"
            checked={settings.notifRecommendations}
            onChange={(v) => onUpdateSettings({ notifRecommendations: v })}
          />
          <ToggleRow
            label="Product news"
            checked={settings.notifProductNews}
            onChange={(v) => onUpdateSettings({ notifProductNews: v })}
          />
          <ToggleRow
            label="Subscription notifications"
            checked={settings.notifSubscription}
            onChange={(v) => onUpdateSettings({ notifSubscription: v })}
          />
          <ToggleRow
            label="Email notifications"
            checked={settings.notifEmail}
            onChange={(v) => onUpdateSettings({ notifEmail: v })}
          />
          <ToggleRow
            label="Push notifications"
            checked={settings.notifPush}
            onChange={(v) => onUpdateSettings({ notifPush: v })}
          />
        </div>
      </section>

      {/* G. Content & Display */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Content & Display
        </h2>
        <div className="divide-y divide-[var(--border-subtle)]/50">
          <ToggleRow
            label="Explicit content filter"
            hint="Allow playback of explicit tracks"
            checked={settings.explicitContent}
            onChange={(v) => onUpdateSettings({ explicitContent: v })}
          />
          <ToggleRow
            label="Canvas"
            hint="Animated artwork backdrop in Full Player"
            checked={settings.animatedCanvas}
            onChange={(v) => onUpdateSettings({ animatedCanvas: v })}
          />
          <ToggleRow
            label="Music videos"
            hint="Allow showing music videos in Full Player (hidden by default)"
            checked={settings.musicVideos}
            onChange={(v) => onUpdateSettings({ musicVideos: v })}
          />
          <ToggleRow
            label="Podcast videos"
            checked={settings.podcastVideos}
            onChange={(v) => onUpdateSettings({ podcastVideos: v })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 pt-1">
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              {t.language}
            </span>
            <select
              value={settings.language}
              onChange={(e) => onUpdateSettings({ language: e.target.value as LanguageCode })}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Appearance
            </span>
            <select
              value={settings.theme}
              onChange={(e) =>
                onUpdateSettings({ theme: e.target.value as ThemeId, customAccent: null })
              }
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              {THEME_LIST.map((theme) => (
                <option key={theme.id} value={theme.id}>
                  {theme.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* H. Storage */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Storage
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] tabular-nums">
            <HardDrive className="h-3.5 w-3.5" />
            {formatBytes(storageBytes)}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="text-sm font-bold text-[var(--text-primary)] tabular-nums">
              {formatBytes(cacheEstimate)}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">Cache</div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="text-sm font-bold text-[var(--text-primary)] tabular-nums">
              {downloadsCount}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">Downloads</div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="text-sm font-bold text-[var(--text-primary)] tabular-nums">
              {playlistsCount}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">Playlists</div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="text-sm font-bold text-[var(--text-primary)] tabular-nums">
              {likedCount}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">Liked Songs</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onClearCache}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            Clear cache
          </button>
          <button
            type="button"
            disabled={downloadsCount === 0}
            onClick={onClearDownloads}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-40"
          >
            Clear downloads
          </button>
          <button
            type="button"
            onClick={onRequestClearData}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-red-500/10 px-4 py-2 text-xs font-medium text-red-400 hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear local data
          </button>
        </div>
      </section>

      {/* I. Apps & Devices */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Apps & Devices
          </h2>
          <button
            type="button"
            onClick={onOpenConnect}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            <Speaker className="h-3.5 w-3.5 text-[var(--accent)]" />
            Connect
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <Laptop className="h-4.5 w-4.5 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                This device
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Active now</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <Smartphone className="h-4.5 w-4.5 shrink-0 text-[var(--text-secondary)]" />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                Mobile & iOS
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                Share › Add to Home Screen
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <Bluetooth className="h-4.5 w-4.5 shrink-0 text-[var(--text-secondary)]" />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                Bluetooth & AirPlay
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                Routed via system audio
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <Mic className="h-4.5 w-4.5 shrink-0 text-[var(--text-secondary)]" />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                Voice assistant
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                Use device media controls
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* J. About */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          About
        </h2>
        <div className="divide-y divide-[var(--border-subtle)]/50">
          <div className="flex items-center justify-between gap-4 py-2">
            <span className="text-xs text-[var(--text-muted)]">App</span>
            <span className="text-sm font-semibold text-[var(--text-primary)]">Alok</span>
          </div>
          <div className="flex items-center justify-between gap-4 py-2">
            <span className="text-xs text-[var(--text-muted)]">Credit</span>
            <span className="text-sm font-medium text-[var(--text-primary)]">
              alokkumar02012@gmail.com
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 py-2">
            <span className="text-xs text-[var(--text-muted)]">Version</span>
            <span className="font-mono-num text-sm text-[var(--text-secondary)]">1.0</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            { key: 'privacy', label: 'Privacy Policy' },
            { key: 'terms', label: 'Terms & Conditions' },
            { key: 'licenses', label: 'Licenses' },
            { key: 'support', label: 'Support' },
            { key: 'oss', label: 'Open Source Licenses' },
          ].map((doc) => (
            <button
              key={doc.key}
              type="button"
              onClick={() => setAboutModalKey(doc.key)}
              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              {doc.label}
            </button>
          ))}
        </div>
      </section>

      {activeDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setAboutModalKey(null)}
        >
          <div
            className="glass-floating w-full max-w-md rounded-2xl p-6 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                {activeDoc.title}
              </h3>
              <button
                type="button"
                onClick={() => setAboutModalKey(null)}
                className="rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {activeDoc.body}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
