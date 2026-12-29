import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Disc3,
  Download,
  Folder,
  FolderPlus,
  Globe,
  Grid2x2,
  Heart,
  List,
  ListPlus,
  Lock,
  Mic,
  Pencil,
  Play,
  Plus,
  Radio,
  Share2,
  Shuffle,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { formatTime } from '../data/presets';
import type {
  AlbumSummary,
  ArtistSummary,
  Playlist,
  PlaylistFolder,
  Track,
} from '../types/music';
import { Artwork } from './Artwork';
import { TrackRow } from './TrackRow';

type LibraryFilter =
  | 'all'
  | 'playlists'
  | 'artists'
  | 'albums'
  | 'podcasts'
  | 'audiobooks'
  | 'liked'
  | 'downloads';

type SortOption = 'recent_played' | 'recent_added' | 'alpha' | 'creator' | 'custom';

interface LibraryViewProps {
  tracksMap: Record<string, Track>;
  playlists: Playlist[];
  folders: PlaylistFolder[];
  likedIds: string[];
  downloadedIds: string[];
  savedAlbums: AlbumSummary[];
  savedPodcasts: AlbumSummary[];
  savedAudiobooks: AlbumSummary[];
  followedArtists: ArtistSummary[];
  creatorLabel: string;
  selectedPlaylistId: string | null;
  currentTrackId: string | null;
  isPlaying: boolean;
  onSelectPlaylist: (id: string | null) => void;
  onCreatePlaylist: (collaborative?: boolean) => void;
  onCreateFolder: () => void;
  onDeleteFolder: (id: string) => void;
  onMovePlaylistToFolder: (playlistId: string, folderId: string | undefined) => void;
  onUpdatePlaylist: (id: string, patch: Partial<Playlist>) => void;
  onDeletePlaylist: (id: string) => void;
  onUpdatePlaylistOrder: (playlistId: string, newTrackIds: string[]) => void;
  onRemoveFromPlaylist: (playlistId: string, trackId: string) => void;
  onToggleMixMode: (playlistId: string) => void;
  onSharePlaylist: (playlist: Playlist) => void;
  onPlayTrack: (track: Track, list?: Track[]) => void;
  onShufflePlay: (tracks: Track[]) => void;
  onToggleLike: (track: Track) => void;
  onDownloadAll: (tracks: Track[]) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (playlistId: string, track: Track) => void;
  onOpenArtist: (artist: ArtistSummary) => void;
  onOpenAlbum: (album: AlbumSummary) => void;
  onGoSocial: (tab: 'blend' | 'jam') => void;
  onGoSearch: () => void;
}

export function LibraryView({
  tracksMap,
  playlists,
  folders,
  likedIds,
  downloadedIds,
  savedAlbums,
  savedPodcasts,
  savedAudiobooks,
  followedArtists,
  creatorLabel,
  selectedPlaylistId,
  currentTrackId,
  isPlaying,
  onSelectPlaylist,
  onCreatePlaylist,
  onCreateFolder,
  onDeleteFolder,
  onMovePlaylistToFolder,
  onUpdatePlaylist,
  onDeletePlaylist,
  onUpdatePlaylistOrder,
  onRemoveFromPlaylist,
  onToggleMixMode,
  onSharePlaylist,
  onPlayTrack,
  onShufflePlay,
  onToggleLike,
  onDownloadAll,
  onAddToQueue,
  onAddToPlaylist,
  onOpenArtist,
  onOpenAlbum,
  onGoSocial,
  onGoSearch,
}: LibraryViewProps) {
  const [filterChip, setFilterChip] = useState<LibraryFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent_added');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({});
  const [editPlaylistOpen, setEditPlaylistOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftDesc, setDraftDesc] = useState('');
  const [draftCover, setDraftCover] = useState('');

  const likedSet = useMemo(() => new Set(likedIds), [likedIds]);
  const likedTracks = useMemo(
    () => likedIds.map((id) => tracksMap[id]).filter(Boolean),
    [likedIds, tracksMap]
  );
  const downloadedTracks = useMemo(() => {
    const saved = downloadedIds.map((id) => tracksMap[id]).filter(Boolean);
    const locals = Object.values(tracksMap).filter((tr) => tr.source === 'local');
    const seen = new Set<string>();
    return [...saved, ...locals].filter((tr) => {
      if (seen.has(tr.id)) return false;
      seen.add(tr.id);
      return true;
    });
  }, [downloadedIds, tracksMap]);

  const activePlaylist = useMemo(() => {
    if (!selectedPlaylistId || selectedPlaylistId === '__liked__') return null;
    return playlists.find((p) => p.id === selectedPlaylistId) || null;
  }, [playlists, selectedPlaylistId]);

  const activeTracks = useMemo(() => {
    if (selectedPlaylistId === '__liked__') return likedTracks;
    if (activePlaylist) {
      return activePlaylist.trackIds.map((id) => tracksMap[id]).filter(Boolean);
    }
    return [];
  }, [selectedPlaylistId, likedTracks, activePlaylist, tracksMap]);

  const sortedPlaylists = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = playlists.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.creator || creatorLabel).toLowerCase().includes(q)
    );
    if (sortBy === 'alpha') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'creator') {
      return [...list].sort((a, b) =>
        (a.creator || creatorLabel).localeCompare(b.creator || creatorLabel)
      );
    }
    if (sortBy === 'recent_played') return [...list].sort((a, b) => b.updatedAt - a.updatedAt);
    if (sortBy === 'custom') return list;
    return [...list].sort((a, b) => b.createdAt - a.createdAt);
  }, [playlists, search, sortBy, creatorLabel]);

  // 11. Dedicated Playlist Page (or Liked Songs)
  if (selectedPlaylistId === '__liked__' || activePlaylist) {
    const isLiked = selectedPlaylistId === '__liked__';
    const title = isLiked ? 'Liked Songs' : activePlaylist!.name;
    const totalSec = activeTracks.reduce((acc, tr) => acc + (tr.duration || 0), 0);
    const isPublic = isLiked ? false : activePlaylist!.isPublic ?? true;

    const moveTrack = (idx: number, dir: -1 | 1) => {
      if (!activePlaylist) return;
      const ids = [...activePlaylist.trackIds];
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= ids.length) return;
      const [moved] = ids.splice(idx, 1);
      ids.splice(nextIdx, 0, moved);
      onUpdatePlaylistOrder(activePlaylist.id, ids);
    };

    const openEdit = () => {
      if (!activePlaylist) return;
      setDraftName(activePlaylist.name);
      setDraftDesc(activePlaylist.description || '');
      setDraftCover(activePlaylist.coverUrl || '');
      setEditPlaylistOpen(true);
    };

    return (
      <div className="space-y-6 pb-10">
        <button
          type="button"
          onClick={() => onSelectPlaylist(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Your Library
        </button>

        {/* A. Playlist Header */}
        <div className="glass-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
            {isLiked ? (
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Heart className="h-12 w-12 fill-current" />
              </div>
            ) : activePlaylist!.coverUrl ? (
              <Artwork src={activePlaylist!.coverUrl} alt={title} className="h-28 w-28" rounded="rounded-2xl" />
            ) : (
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Sparkles className="h-12 w-12" />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                {isLiked ? 'Private collection' : isPublic ? 'Public playlist' : 'Private playlist'}
                {!isLiked && activePlaylist!.collaborative && ' · Collaborative'}
              </div>
              <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] truncate">
                {title}
              </h1>
              {!isLiked && activePlaylist!.description && (
                <p className="text-sm text-[var(--text-secondary)]">{activePlaylist!.description}</p>
              )}
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                {isLiked ? 'Alok' : activePlaylist!.creator || creatorLabel} · {activeTracks.length} songs · {formatTime(totalSec)}
                {!isLiked && ` · Created ${new Date(activePlaylist!.createdAt).toLocaleDateString()}`}
              </p>
            </div>
          </div>

          {/* B. Playlist Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={activeTracks.length === 0}
              onClick={() => activeTracks[0] && onPlayTrack(activeTracks[0], activeTracks)}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--accent-contrast)] disabled:opacity-40"
            >
              <Play className="h-4 w-4 fill-current" />
              Play
            </button>
            <button
              type="button"
              disabled={activeTracks.length === 0}
              onClick={() => onShufflePlay(activeTracks)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-40"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Shuffle
            </button>
            <button
              type="button"
              disabled={activeTracks.length === 0}
              onClick={() => onDownloadAll(activeTracks)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </button>

            {!isLiked && activePlaylist && (
              <>
                <button
                  type="button"
                  onClick={() => onToggleMixMode(activePlaylist.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium"
                  style={{
                    borderColor: activePlaylist.mixMode ? 'var(--accent)' : 'var(--border-subtle)',
                    color: activePlaylist.mixMode ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  <Disc3 className="h-3.5 w-3.5" />
                  {activePlaylist.mixMode ? 'Mix On' : 'Mix'}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePlaylist(activePlaylist.id, { isPublic: !isPublic })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)]"
                >
                  {isPublic ? <Lock className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
                  {isPublic ? 'Make Private' : 'Make Public'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePlaylist(activePlaylist.id, {
                      collaborative: !activePlaylist.collaborative,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium"
                  style={{
                    color: activePlaylist.collaborative ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  <Users className="h-3.5 w-3.5" />
                  Collab
                </button>
                <button
                  type="button"
                  onClick={openEdit}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Details
                </button>
                <button
                  type="button"
                  onClick={() => onSharePlaylist(activePlaylist)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </button>
                <button
                  type="button"
                  onClick={onGoSearch}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Songs
                </button>
                {folders.length > 0 && (
                  <select
                    value={activePlaylist.folderId || ''}
                    onChange={(e) =>
                      onMovePlaylistToFolder(activePlaylist.id, e.target.value || undefined)
                    }
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    <option value="">No folder</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        Folder: {f.name}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => onDeletePlaylist(activePlaylist.id)}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-muted)] hover:text-red-400"
                  title="Delete playlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tracks with Reorder / Remove */}
        {activeTracks.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">
              No tracks in this playlist yet.
            </p>
            <button
              type="button"
              onClick={onGoSearch}
              className="rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[var(--accent-contrast)]"
            >
              Find songs
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            {activeTracks.map((track, idx) => (
              <div key={`${track.id}-${idx}`} className="flex items-center gap-1">
                <div className="min-w-0 flex-1">
                  <TrackRow
                    track={track}
                    index={idx}
                    isCurrent={currentTrackId === track.id}
                    isPlaying={isPlaying}
                    isLiked={likedSet.has(track.id)}
                    compact={false}
                    keyNotation="camelot"
                    playlists={playlists}
                    showBpmKey={false}
                    onPlay={() => onPlayTrack(track, activeTracks)}
                    onToggleLike={() => onToggleLike(track)}
                    onAddToQueue={() => onAddToQueue(track)}
                    onAddToPlaylist={(plId) => onAddToPlaylist(plId, track)}
                    onRemove={
                      !isLiked && activePlaylist
                        ? () => onRemoveFromPlaylist(activePlaylist.id, track.id)
                        : undefined
                    }
                  />
                </div>
                {!isLiked && activePlaylist && activeTracks.length > 1 && (
                  <div className="flex flex-col shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveTrack(idx, -1)}
                      className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-25"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === activeTracks.length - 1}
                      onClick={() => moveTrack(idx, 1)}
                      className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-25"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Edit Playlist Modal */}
        {editPlaylistOpen && activePlaylist && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setEditPlaylistOpen(false)}
          >
            <div
              className="glass-floating w-full max-w-sm rounded-2xl p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Edit details
                </h3>
                <button
                  type="button"
                  onClick={() => setEditPlaylistOpen(false)}
                  className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Playlist name"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
              <textarea
                value={draftDesc}
                onChange={(e) => setDraftDesc(e.target.value)}
                rows={2}
                placeholder="Add description"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
              <input
                type="url"
                value={draftCover}
                onChange={(e) => setDraftCover(e.target.value)}
                placeholder="Cover image URL (optional)"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditPlaylistOpen(false)}
                  className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (draftName.trim()) {
                      onUpdatePlaylist(activePlaylist.id, {
                        name: draftName.trim(),
                        description: draftDesc.trim(),
                        coverUrl: draftCover.trim() || undefined,
                        updatedAt: Date.now(),
                      });
                    }
                    setEditPlaylistOpen(false);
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

  const filterChips: { id: LibraryFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'playlists', label: `Playlists (${playlists.length})` },
    { id: 'artists', label: `Artists (${followedArtists.length})` },
    { id: 'albums', label: `Albums (${savedAlbums.length})` },
    { id: 'podcasts', label: `Podcasts (${savedPodcasts.length})` },
    { id: 'audiobooks', label: `Audiobooks (${savedAudiobooks.length})` },
    { id: 'liked', label: `Liked (${likedIds.length})` },
    { id: 'downloads', label: `Downloaded (${downloadedTracks.length})` },
  ];

  const ungrouped = sortedPlaylists.filter(
    (p) => !p.folderId || !folders.some((f) => f.id === p.folderId)
  );

  const renderPlaylistCard = (pl: Playlist) => (
    <button
      key={pl.id}
      type="button"
      onClick={() => onSelectPlaylist(pl.id)}
      className={`glass-card flex ${
        viewMode === 'grid' ? 'flex-col items-start p-4' : 'items-center gap-4 p-3'
      } rounded-2xl text-left transition-colors hover:bg-[var(--bg-hover)]`}
    >
      <Artwork src={pl.coverUrl} alt={pl.name} className="h-12 w-12" rounded="rounded-lg" />
      <div className={`min-w-0 ${viewMode === 'grid' ? 'mt-3 w-full' : 'flex-1'}`}>
        <div className="truncate font-display text-sm font-semibold text-[var(--text-primary)]">
          {pl.name}
        </div>
        <div className="truncate text-xs text-[var(--text-muted)] tabular-nums">
          {pl.trackIds.length} songs · {pl.collaborative ? 'Collab' : pl.isPublic === false ? 'Private' : 'Public'}
        </div>
      </div>
    </button>
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Header + Create Menu */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          Your Library
        </h1>

        <div className="relative">
          <button
            type="button"
            onClick={() => setCreateMenuOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Create
          </button>

          {createMenuOpen && (
            <div className="glass-floating absolute right-0 top-11 z-40 w-56 rounded-2xl p-2 shadow-2xl space-y-1">
              <button
                type="button"
                onClick={() => {
                  setCreateMenuOpen(false);
                  onCreatePlaylist(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                <ListPlus className="h-4 w-4 text-[var(--accent)]" />
                Create Playlist
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreateMenuOpen(false);
                  onCreatePlaylist(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                <Users className="h-4 w-4 text-[var(--accent)]" />
                Collaborative Playlist
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreateMenuOpen(false);
                  onCreateFolder();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                <FolderPlus className="h-4 w-4 text-[var(--accent)]" />
                Create Folder
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreateMenuOpen(false);
                  onGoSocial('blend');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                Blend
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreateMenuOpen(false);
                  onGoSocial('jam');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                <Radio className="h-4 w-4 text-[var(--accent)]" />
                Start a Jam
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {filterChips.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilterChip(item.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              filterChip === item.id
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Library Search, Sorting & Grid/List View */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search in Your Library…"
          className="w-full sm:w-64 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
          >
            <option value="recent_played">Recently Played</option>
            <option value="recent_added">Recently Added</option>
            <option value="alpha">Alphabetical</option>
            <option value="creator">Creator</option>
            <option value="custom">Custom Order</option>
          </select>
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Toggle Grid or List view"
          >
            {viewMode === 'grid' ? <List className="h-4 w-4" /> : <Grid2x2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Playlists & Folders */}
      {(filterChip === 'all' || filterChip === 'playlists') && (
        <div className="space-y-4">
          {folders.map((folder) => {
            const inside = sortedPlaylists.filter((p) => p.folderId === folder.id);
            const isOpen = openFolders[folder.id] ?? true;
            return (
              <div key={folder.id} className="glass-card rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setOpenFolders((prev) => ({ ...prev, [folder.id]: !isOpen }))}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    <Folder className="h-4 w-4 text-[var(--accent)]" />
                    <span className="truncate text-sm font-semibold text-[var(--text-primary)]">{folder.name}</span>
                    <span className="text-xs text-[var(--text-muted)] tabular-nums">{inside.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteFolder(folder.id)}
                    className="rounded-lg p-1 text-[var(--text-muted)] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {isOpen && inside.length > 0 && (
                  <div className={`border-t border-[var(--border-subtle)] p-3 ${viewMode === 'grid' ? 'grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'space-y-2'}`}>
                    {inside.map(renderPlaylistCard)}
                  </div>
                )}
              </div>
            );
          })}

          <div className={viewMode === 'grid' ? 'grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'space-y-2'}>
            {filterChip === 'all' && (
              <button
                type="button"
                onClick={() => onSelectPlaylist('__liked__')}
                className={`glass-card flex ${
                  viewMode === 'grid' ? 'flex-col items-start p-4' : 'items-center gap-4 p-3'
                } rounded-2xl text-left transition-colors hover:bg-[var(--bg-hover)]`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                  <Heart className="h-6 w-6 fill-current" />
                </div>
                <div className={viewMode === 'grid' ? 'mt-3' : ''}>
                  <div className="font-display text-sm font-semibold text-[var(--text-primary)]">Liked Songs</div>
                  <div className="text-xs text-[var(--text-muted)] tabular-nums">{likedIds.length} songs</div>
                </div>
              </button>
            )}
            {ungrouped.map(renderPlaylistCard)}
          </div>
        </div>
      )}

      {/* Liked Songs */}
      {filterChip === 'liked' &&
        (likedTracks.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
            No liked songs yet.
          </div>
        ) : (
          <div className="space-y-1">
            {likedTracks.map((tr, i) => (
              <TrackRow
                key={tr.id}
                track={tr}
                index={i}
                isCurrent={currentTrackId === tr.id}
                isPlaying={isPlaying}
                isLiked
                compact={false}
                keyNotation="camelot"
                playlists={playlists}
                showBpmKey={false}
                onPlay={() => onPlayTrack(tr, likedTracks)}
                onToggleLike={() => onToggleLike(tr)}
                onAddToQueue={() => onAddToQueue(tr)}
                onAddToPlaylist={(plId) => onAddToPlaylist(plId, tr)}
              />
            ))}
          </div>
        ))}

      {/* Artists */}
      {filterChip === 'artists' &&
        (followedArtists.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
            No followed artists yet.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {followedArtists.map((ar) => (
              <button
                key={ar.id}
                type="button"
                onClick={() => onOpenArtist(ar)}
                className="glass-card flex items-center gap-3 rounded-2xl p-3 text-left hover:bg-[var(--bg-hover)]"
              >
                <Artwork src={ar.artworkUrl} alt={ar.name} className="h-12 w-12" rounded="rounded-full" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[var(--text-primary)]">{ar.name}</div>
                  <div className="truncate text-xs text-[var(--text-muted)]">{ar.genre || 'Artist'}</div>
                </div>
              </button>
            ))}
          </div>
        ))}

      {/* Albums */}
      {filterChip === 'albums' &&
        (savedAlbums.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
            No saved albums yet.
          </div>
        ) : (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
            {savedAlbums.map((al) => (
              <button
                key={al.id}
                type="button"
                onClick={() => onOpenAlbum(al)}
                className="glass-card flex flex-col rounded-2xl p-3 text-left hover:bg-[var(--bg-hover)]"
              >
                <Artwork src={al.artworkUrl} alt={al.title} className="aspect-square w-full" />
                <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">{al.title}</div>
                <div className="truncate text-xs text-[var(--text-secondary)]">{al.artist}</div>
              </button>
            ))}
          </div>
        ))}

      {/* Podcasts */}
      {filterChip === 'podcasts' &&
        (savedPodcasts.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
            <Mic className="mx-auto mb-2 h-6 w-6 text-[var(--text-muted)]" />
            No followed podcasts yet.
          </div>
        ) : (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {savedPodcasts.map((pod) => (
              <div key={pod.id} className="glass-card flex flex-col rounded-2xl p-3">
                <Artwork src={pod.artworkUrl} alt={pod.title} className="aspect-square w-full" />
                <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">{pod.title}</div>
                <div className="truncate text-xs text-[var(--text-muted)]">{pod.artist}</div>
              </div>
            ))}
          </div>
        ))}

      {/* Audiobooks */}
      {filterChip === 'audiobooks' &&
        (savedAudiobooks.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
            <BookOpen className="mx-auto mb-2 h-6 w-6 text-[var(--text-muted)]" />
            No saved audiobooks yet.
          </div>
        ) : (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {savedAudiobooks.map((bk) => (
              <div key={bk.id} className="glass-card flex flex-col rounded-2xl p-3">
                <Artwork src={bk.artworkUrl} alt={bk.title} className="aspect-square w-full" />
                <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">{bk.title}</div>
                <div className="truncate text-xs text-[var(--text-muted)]">{bk.artist}</div>
              </div>
            ))}
          </div>
        ))}

      {/* Downloaded Content */}
      {filterChip === 'downloads' &&
        (downloadedTracks.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
            <Download className="mx-auto mb-2 h-6 w-6 text-[var(--text-muted)]" />
            No downloaded songs yet.
          </div>
        ) : (
          <div className="space-y-1">
            {downloadedTracks.map((tr, i) => (
              <TrackRow
                key={tr.id}
                track={tr}
                index={i}
                isCurrent={currentTrackId === tr.id}
                isPlaying={isPlaying}
                isLiked={likedSet.has(tr.id)}
                compact={false}
                keyNotation="camelot"
                playlists={playlists}
                showBpmKey={false}
                onPlay={() => onPlayTrack(tr, downloadedTracks)}
                onToggleLike={() => onToggleLike(tr)}
                onAddToQueue={() => onAddToQueue(tr)}
                onAddToPlaylist={(plId) => onAddToPlaylist(plId, tr)}
              />
            ))}
          </div>
        ))}
    </div>
  );
}
