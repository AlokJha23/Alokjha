import { Heart, ListMusic, Loader2, Pause, Play, Speaker } from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { Track } from '../types/music';
import { Artwork } from './Artwork';

interface BottomPlayerProps {
  track: Track | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  isLiked: boolean;
  t: Translations;
  onTogglePlay: () => void;
  onToggleLike: () => void;
  onOpenConnect: () => void;
  onOpenQueue: () => void;
  onOpenFullPlayer: () => void;
}

export function BottomPlayer({
  track,
  isPlaying,
  isBuffering,
  currentTime,
  duration,
  isLiked,
  t,
  onTogglePlay,
  onToggleLike,
  onOpenConnect,
  onOpenQueue,
  onOpenFullPlayer,
}: BottomPlayerProps) {
  const effectiveDuration = duration > 0 ? duration : track?.duration || 0;
  const isLive = Boolean(track?.isLiveStream);
  const progressPct =
    isLive || effectiveDuration <= 0
      ? 100
      : Math.min(100, Math.max(0, (currentTime / effectiveDuration) * 100));

  return (
    <footer className="glass-floating relative z-20 shrink-0 rounded-2xl overflow-hidden">
      {/* Slim progress hairline */}
      {track && (
        <div className="h-[2px] w-full bg-[var(--border-subtle)]">
          <div
            className="h-full bg-[var(--accent)] transition-[width] duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Mini Player: Artwork, Song Name, Artist, Device/Connect, Like, Play/Pause */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5">
        <button
          type="button"
          onClick={() => track && onOpenFullPlayer()}
          className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] rounded-lg"
          disabled={!track}
        >
          <Artwork
            src={track?.artworkUrl}
            alt={track?.title || 'No track'}
            isRadio={track?.isLiveStream}
            className="h-11 w-11 sm:h-12 sm:w-12"
            rounded="rounded-lg"
          />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
              {track ? track.title : 'Tap any song to play'}
            </div>
            <div className="truncate text-xs text-[var(--text-secondary)]">
              {track ? track.artist : 'Alok'}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onOpenQueue}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            aria-label="Open queue"
            title="Queue"
          >
            <ListMusic className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={onOpenConnect}
            className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            aria-label="Connect to a device"
            title="Connect to a device"
          >
            <Speaker className="h-4.5 w-4.5" />
          </button>
          {track && (
            <button
              type="button"
              onClick={onToggleLike}
              className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-hover)]"
              aria-label={isLiked ? 'Unlike' : 'Like'}
            >
              <Heart
                className="h-5 w-5"
                style={{
                  color: isLiked ? 'var(--accent)' : 'var(--text-secondary)',
                  fill: isLiked ? 'var(--accent)' : 'none',
                }}
              />
            </button>
          )}
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={!track}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-40"
            aria-label={isPlaying ? t.pause : t.play}
          >
            {isBuffering ? (
              <Loader2 className="h-5 w-5 animate-spin text-[var(--accent)]" />
            ) : isPlaying ? (
              <Pause className="h-6 w-6 fill-current" />
            ) : (
              <Play className="h-6 w-6 fill-current ml-0.5" />
            )}
          </button>
        </div>
      </div>
    </footer>
  );
}
