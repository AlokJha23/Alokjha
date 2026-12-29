import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Download,
  Loader2,
  Play,
  Share2,
  Shuffle,
} from 'lucide-react';
import { formatTime } from '../data/presets';
import type { RegionConfig } from '../data/regions';
import { searchCatalog } from '../services/catalogApi';
import type { AlbumSummary, Playlist, Track } from '../types/music';
import { Artwork } from './Artwork';
import { TrackRow } from './TrackRow';

interface AlbumViewProps {
  album: AlbumSummary;
  region: RegionConfig;
  isSaved: boolean;
  playlists: Playlist[];
  likedSet: Set<string>;
  currentTrackId: string | null;
  isPlaying: boolean;
  onBack: () => void;
  onToggleSave: (album: AlbumSummary) => void;
  onPlayTrack: (track: Track, list?: Track[]) => void;
  onShufflePlay: (tracks: Track[]) => void;
  onDownloadAll: (tracks: Track[]) => void;
  onToggleLike: (track: Track) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (playlistId: string, track: Track) => void;
  onOpenArtistByName: (name: string) => void;
  onShare: (text: string) => void;
}

export function AlbumView({
  album,
  region,
  isSaved,
  playlists,
  likedSet,
  currentTrackId,
  isPlaying,
  onBack,
  onToggleSave,
  onPlayTrack,
  onShufflePlay,
  onDownloadAll,
  onToggleLike,
  onAddToQueue,
  onAddToPlaylist,
  onOpenArtistByName,
  onShare,
}: AlbumViewProps) {
  const [loading, setLoading] = useState(true);
  const [tracks, setTracks] = useState<Track[]>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    searchCatalog(`${album.artist} ${album.title}`, 20, region.itunesCountry)
      .then((res) => {
        if (cancelled) return;
        const matched = res.tracks.filter(
          (tr) => tr.album.toLowerCase().includes(album.title.toLowerCase())
        );
        setTracks(matched.length >= 2 ? matched : res.tracks.slice(0, 12));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [album.artist, album.title, region.itunesCountry]);

  const totalSec = tracks.reduce((acc, tr) => acc + (tr.duration || 0), 0);

  return (
    <div className="space-y-6 pb-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      <section className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
          <Artwork src={album.artworkUrl} alt={album.title} className="h-28 w-28 shadow-xl" rounded="rounded-2xl" />
          <div className="min-w-0 space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Album
            </div>
            <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] truncate">
              {album.title}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              <button
                type="button"
                onClick={() => onOpenArtistByName(album.artist)}
                className="font-semibold text-[var(--text-primary)] hover:underline"
              >
                {album.artist}
              </button>
              {album.year ? ` · ${album.year}` : ''} · {tracks.length} songs · {formatTime(totalSec)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => tracks[0] && onPlayTrack(tracks[0], tracks)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--accent-contrast)] disabled:opacity-40"
          >
            <Play className="h-4 w-4 fill-current" />
            Play
          </button>
          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => onShufflePlay(tracks)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={() => onToggleSave(album)}
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold"
            style={{
              borderColor: isSaved ? 'var(--accent)' : 'var(--border-subtle)',
              color: isSaved ? 'var(--accent)' : 'var(--text-primary)',
            }}
          >
            <Bookmark className="h-3.5 w-3.5" style={{ fill: isSaved ? 'var(--accent)' : 'none' }} />
            {isSaved ? 'Saved' : 'Save Album'}
          </button>
          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => onDownloadAll(tracks)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </button>
          <button
            type="button"
            onClick={() => onShare(`${album.title} by ${album.artist} on Alok`)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)]"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </button>
        </div>
      </section>

      {loading ? (
        <div className="flex items-center gap-2 py-8 text-sm text-[var(--text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
          Loading album tracks…
        </div>
      ) : (
        <div className="space-y-1">
          {tracks.map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              isCurrent={currentTrackId === track.id}
              isPlaying={isPlaying}
              isLiked={likedSet.has(track.id)}
              compact={false}
              keyNotation="camelot"
              playlists={playlists}
              showBpmKey={false}
              onPlay={() => onPlayTrack(track, tracks)}
              onToggleLike={() => onToggleLike(track)}
              onAddToQueue={() => onAddToQueue(track)}
              onAddToPlaylist={(plId) => onAddToPlaylist(plId, track)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
