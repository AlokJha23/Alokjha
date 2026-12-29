import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Loader2,
  Play,
  Radio,
  Share2,
  Shuffle,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import type { RegionConfig } from '../data/regions';
import { searchCatalog } from '../services/catalogApi';
import type { AlbumSummary, ArtistSummary, Playlist, Track } from '../types/music';
import { Artwork } from './Artwork';
import { TrackRow } from './TrackRow';

interface ArtistViewProps {
  artist: ArtistSummary;
  region: RegionConfig;
  isFollowed: boolean;
  playlists: Playlist[];
  likedSet: Set<string>;
  currentTrackId: string | null;
  isPlaying: boolean;
  onBack: () => void;
  onToggleFollow: (artist: ArtistSummary) => void;
  onPlayTrack: (track: Track, list?: Track[]) => void;
  onShufflePlay: (tracks: Track[]) => void;
  onToggleLike: (track: Track) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (playlistId: string, track: Track) => void;
  onOpenAlbum: (album: AlbumSummary) => void;
  onStartArtistRadio: (artistName: string, tracks: Track[]) => void;
  onShare: (text: string) => void;
}

export function ArtistView({
  artist,
  region,
  isFollowed,
  playlists,
  likedSet,
  currentTrackId,
  isPlaying,
  onBack,
  onToggleFollow,
  onPlayTrack,
  onShufflePlay,
  onToggleLike,
  onAddToQueue,
  onAddToPlaylist,
  onOpenAlbum,
  onStartArtistRadio,
  onShare,
}: ArtistViewProps) {
  const [loading, setLoading] = useState(true);
  const [songs, setSongs] = useState<Track[]>([]);
  const [albums, setAlbums] = useState<AlbumSummary[]>([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    searchCatalog(artist.name, 16, region.itunesCountry)
      .then((res) => {
        if (cancelled) return;
        setSongs(res.tracks.slice(0, 10));
        setAlbums(res.albums.slice(0, 8));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [artist.name, region.itunesCountry]);

  return (
    <div className="space-y-7 pb-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      {/* 1. Header */}
      <section className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
          <Artwork
            src={artist.artworkUrl || songs[0]?.artworkUrl}
            alt={artist.name}
            className="h-28 w-28 shadow-xl"
            rounded="rounded-full"
          />
          <div className="min-w-0 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <BadgeCheck className="h-4 w-4" />
              Verified Artist
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] truncate">
              {artist.name}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {artist.genre || songs[0]?.genre || 'Music'} · {region.name} catalog
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={songs.length === 0}
            onClick={() => songs[0] && onPlayTrack(songs[0], songs)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--accent-contrast)] disabled:opacity-40"
          >
            <Play className="h-4 w-4 fill-current" />
            Play
          </button>
          <button
            type="button"
            disabled={songs.length === 0}
            onClick={() => onShufflePlay(songs)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={() => onToggleFollow(artist)}
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold"
            style={{
              borderColor: isFollowed ? 'var(--accent)' : 'var(--border-subtle)',
              color: isFollowed ? 'var(--accent)' : 'var(--text-primary)',
            }}
          >
            {isFollowed ? <UserCheck className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
            {isFollowed ? 'Following' : 'Follow'}
          </button>
          <button
            type="button"
            disabled={songs.length === 0}
            onClick={() => onStartArtistRadio(artist.name, songs)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40"
          >
            <Radio className="h-3.5 w-3.5 text-[var(--accent)]" />
            Artist Radio
          </button>
          <button
            type="button"
            onClick={() => onShare(`Check out ${artist.name} on Alok`)}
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
          Loading artist profile…
        </div>
      ) : (
        <>
          {/* 2. Popular Songs */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Popular Songs
            </h2>
            <div className="space-y-1">
              {songs.map((track, idx) => (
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
                  onPlay={() => onPlayTrack(track, songs)}
                  onToggleLike={() => onToggleLike(track)}
                  onAddToQueue={() => onAddToQueue(track)}
                  onAddToPlaylist={(plId) => onAddToPlaylist(plId, track)}
                />
              ))}
            </div>
          </section>

          {/* 3. Popular Releases */}
          {albums.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Popular Releases
              </h2>
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                {albums.map((al) => (
                  <button
                    key={al.id}
                    type="button"
                    onClick={() => onOpenAlbum(al)}
                    className="glass-card flex flex-col rounded-2xl p-3 text-left hover:bg-[var(--bg-hover)]"
                  >
                    <Artwork src={al.artworkUrl} alt={al.title} className="aspect-square w-full" rounded="rounded-xl" />
                    <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">{al.title}</div>
                    <div className="truncate text-xs text-[var(--text-muted)]">
                      {al.year ? `${al.year} · ` : ''}Album
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 4. About Artist & Concerts */}
          <div className="grid gap-4 sm:grid-cols-2">
            <section className="glass-card rounded-2xl p-5 space-y-2">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                About {artist.name}
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Explore top tracks, albums, and Artist Radio from {artist.name} in the {region.name} catalog.
              </p>
            </section>
            <section className="glass-card rounded-2xl p-5 space-y-2">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)] inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[var(--accent)]" />
                Events & Artist Pick
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                No upcoming concert dates listed right now.
              </p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
