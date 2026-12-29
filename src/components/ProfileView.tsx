import { useMemo, useState } from 'react';
import {
  Copy,
  Disc3,
  Lock,
  Pencil,
  Share2,
  Shield,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import type { ArtistSummary, BrandingConfig, PlayEvent, Playlist } from '../types/music';
import { Artwork } from './Artwork';

interface ProfileViewProps {
  branding: BrandingConfig;
  profileBio: string;
  avatarColor: string;
  followedArtists: ArtistSummary[];
  playlists: Playlist[];
  playHistory: PlayEvent[];
  showRecentArtists: boolean;
  onSaveProfile: (bio: string, color: string) => void;
  onUnfollowArtist: (artist: ArtistSummary) => void;
  onExploreArtist: (name: string) => void;
  onOpenPlaylist: (id: string) => void;
  onShareProfile: () => void;
  onCopyProfileLink: () => void;
  onGoPrivacySettings: () => void;
}

const AVATAR_COLORS = [
  '#1db954',
  '#38bdf8',
  '#a78bfa',
  '#fb7185',
  '#f59e0b',
  '#2dd4bf',
];

export function ProfileView({
  branding,
  profileBio,
  avatarColor,
  followedArtists,
  playlists,
  playHistory,
  showRecentArtists,
  onSaveProfile,
  onUnfollowArtist,
  onExploreArtist,
  onOpenPlaylist,
  onShareProfile,
  onCopyProfileLink,
  onGoPrivacySettings,
}: ProfileViewProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [draftBio, setDraftBio] = useState(profileBio);
  const [draftColor, setDraftColor] = useState(avatarColor || '#1db954');

  const publicPlaylists = useMemo(
    () => playlists.filter((pl) => pl.isPublic !== false),
    [playlists]
  );

  const recentArtists = useMemo(() => {
    const seen = new Set<string>();
    const names: string[] = [];
    for (const ev of playHistory) {
      const clean = ev.artist.trim();
      if (!clean || seen.has(clean.toLowerCase())) continue;
      seen.add(clean.toLowerCase());
      names.push(clean);
      if (names.length >= 6) break;
    }
    return names;
  }, [playHistory]);

  const openEdit = () => {
    setDraftBio(profileBio);
    setDraftColor(avatarColor || '#1db954');
    setEditOpen(true);
  };

  return (
    <div className="space-y-8 pb-12 max-w-4xl">
      {/* Profile Header */}
      <section className="glass-card rounded-2xl p-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <div
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full font-display text-3xl font-bold text-black shadow-lg"
            style={{ backgroundColor: avatarColor || '#1db954' }}
          >
            {(branding.appName || 'A').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 space-y-1">
            <h1 className="truncate font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              {branding.appName || 'Alok'}
            </h1>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              @alok · {branding.creatorName || 'alokkumar02012@gmail.com'}
            </p>
            {profileBio && (
              <p className="text-xs text-[var(--text-muted)] line-clamp-2 max-w-md pt-0.5">
                {profileBio}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openEdit}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
          >
            <Pencil className="h-3.5 w-3.5 text-[var(--accent)]" />
            Edit Profile
          </button>
          <button
            type="button"
            onClick={onShareProfile}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            aria-label="Share Profile"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </button>
          <button
            type="button"
            onClick={onCopyProfileLink}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            aria-label="Copy Profile Link"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Link
          </button>
          <button
            type="button"
            onClick={onGoPrivacySettings}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            aria-label="Privacy Settings"
          >
            <Shield className="h-3.5 w-3.5" />
            Privacy
          </button>
        </div>
      </section>

      {/* Stats Summary */}
      <section className="grid grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-4 text-center">
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            0
          </div>
          <div className="mt-0.5 text-xs text-[var(--text-muted)]">Followers</div>
        </div>
        <div className="glass-card rounded-2xl p-4 text-center">
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {followedArtists.length}
          </div>
          <div className="mt-0.5 text-xs text-[var(--text-muted)]">Following</div>
        </div>
        <div className="glass-card rounded-2xl p-4 text-center">
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {publicPlaylists.length}
          </div>
          <div className="mt-0.5 text-xs text-[var(--text-muted)]">Public Playlists</div>
        </div>
      </section>

      {/* Recently Played Artists */}
      {showRecentArtists && recentArtists.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Recently Played Artists
          </h2>
          <div className="flex flex-wrap gap-2">
            {recentArtists.map((artistName) => (
              <button
                key={artistName}
                type="button"
                onClick={() => onExploreArtist(artistName)}
                className="glass-card rounded-full px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                {artistName}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Public Playlists */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Public Playlists
        </h2>
        {publicPlaylists.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
            No public playlists yet. Create one in Your Library.
          </div>
        ) : (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {publicPlaylists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => onOpenPlaylist(pl.id)}
                className="glass-card flex flex-col items-start rounded-2xl p-3 text-left transition-colors hover:bg-[var(--bg-hover)]"
              >
                {pl.coverUrl ? (
                  <Artwork
                    src={pl.coverUrl}
                    alt={pl.name}
                    className="aspect-square w-full"
                    rounded="rounded-xl"
                  />
                ) : (
                  <div className="flex aspect-square w-full items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Disc3 className="h-10 w-10" />
                  </div>
                )}
                <div className="mt-2.5 w-full truncate text-sm font-semibold text-[var(--text-primary)]">
                  {pl.name}
                </div>
                <div className="w-full truncate text-xs text-[var(--text-muted)] tabular-nums">
                  {pl.trackIds.length} songs
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Following */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Following
        </h2>
        {followedArtists.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
            Not following any artists yet. Follow artists from Search.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {followedArtists.map((ar) => (
              <div
                key={ar.id}
                className="glass-card flex items-center justify-between gap-3 rounded-2xl p-3"
              >
                <button
                  type="button"
                  onClick={() => onExploreArtist(ar.name)}
                  className="flex min-w-0 items-center gap-3 text-left"
                >
                  <Artwork
                    src={ar.artworkUrl}
                    alt={ar.name}
                    className="h-12 w-12"
                    rounded="rounded-full"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {ar.name}
                    </div>
                    <div className="truncate text-xs text-[var(--text-muted)]">
                      {ar.genre || 'Artist'}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onUnfollowArtist(ar)}
                  className="shrink-0 rounded-full border border-[var(--border-subtle)] p-2 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-red-400"
                  title="Unfollow"
                  aria-label={`Unfollow ${ar.name}`}
                >
                  <UserMinus className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Followers */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Followers
        </h2>
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
          <Users className="mx-auto mb-2 h-6 w-6 text-[var(--text-muted)]" />
          No followers yet.
        </div>
      </section>

      {/* Edit Profile Modal (Name, handle & email remain locked) */}
      {editOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setEditOpen(false)}
        >
          <div
            className="glass-floating w-full max-w-sm rounded-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Edit Profile
              </h3>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Locked identity fields */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <span>Name</span>
                <span className="inline-flex items-center gap-1 text-[var(--text-primary)] font-semibold">
                  <Lock className="h-3 w-3 text-[var(--accent)]" />
                  Alok
                </span>
              </div>
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <span>Handle</span>
                <span className="text-[var(--text-primary)]">@alok</span>
              </div>
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <span>Email</span>
                <span className="truncate text-[var(--text-primary)]">
                  alokkumar02012@gmail.com
                </span>
              </div>
            </div>

            {/* Avatar Color */}
            <div className="space-y-2">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Avatar color
              </span>
              <div className="flex items-center gap-2.5">
                {AVATAR_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setDraftColor(hex)}
                    className={`h-8 w-8 rounded-full transition-transform ${
                      draftColor === hex ? 'scale-110 ring-2 ring-white' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Select color ${hex}`}
                  />
                ))}
              </div>
            </div>

            {/* Bio */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Bio
              </span>
              <textarea
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                rows={3}
                maxLength={140}
                placeholder="Write a short bio…"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveProfile(draftBio.trim(), draftColor);
                  setEditOpen(false);
                }}
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
