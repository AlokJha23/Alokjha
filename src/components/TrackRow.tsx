import { useState } from 'react';
import { Heart, ListPlus, Pause, Play, Plus, Trash2 } from 'lucide-react';
import { formatTime } from '../data/presets';
import type { Playlist, Track } from '../types/music';
import { Artwork } from './Artwork';

interface TrackRowProps {
  track: Track;
  index: number;
  isCurrent: boolean;
  isPlaying: boolean;
  isLiked: boolean;
  compact: boolean;
  keyNotation: 'camelot' | 'standard';
  playlists: Playlist[];
  showBpmKey?: boolean;
  onPlay: () => void;
  onToggleLike: () => void;
  onAddToQueue: () => void;
  onAddToPlaylist: (playlistId: string) => void;
  onRemove?: () => void;
  reasonSubtitle?: string;
  draggable?: boolean;
  onDragStart?: () => void;
}

export function TrackRow({
  track,
  index,
  isCurrent,
  isPlaying,
  isLiked,
  compact,
  keyNotation,
  playlists,
  showBpmKey = true,
  onPlay,
  onToggleLike,
  onAddToQueue,
  onAddToPlaylist,
  onRemove,
  reasonSubtitle,
  draggable = false,
  onDragStart,
}: TrackRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      className={`group relative flex items-center gap-3 rounded-lg border border-transparent px-3 transition-colors hover:bg-[var(--bg-hover)] ${
        compact ? 'py-1.5' : 'py-2.5'
      } ${isCurrent ? 'bg-[var(--bg-elevated)] border-[var(--border-subtle)]' : ''}`}
    >
      {/* Index / Play button */}
      <button
        type="button"
        onClick={onPlay}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
        aria-label={`Play ${track.title}`}
      >
        <span
          className={`font-mono-num text-xs group-hover:hidden ${
            isCurrent ? 'hidden' : 'block'
          }`}
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        {isCurrent && isPlaying ? (
          <Pause
            className="h-4 w-4 fill-current"
            style={{ color: 'var(--accent)' }}
          />
        ) : (
          <Play
            className={`h-4 w-4 fill-current ${
              isCurrent ? 'block' : 'hidden group-hover:block'
            }`}
            style={{ color: isCurrent ? 'var(--accent)' : undefined }}
          />
        )}
      </button>

      {/* Cover + Title + Artist */}
      <button
        type="button"
        onClick={onPlay}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <Artwork
          src={track.artworkUrl}
          alt={track.title}
          isRadio={track.isLiveStream}
          className={compact ? 'h-8 w-8' : 'h-10 w-10'}
        />
        <div className="min-w-0 flex-1">
          <div
            className="truncate text-sm font-medium"
            style={{ color: isCurrent ? 'var(--accent)' : 'var(--text-primary)' }}
          >
            {track.title}
          </div>
          <div className="truncate text-xs text-[var(--text-secondary)]">
            {track.artist}
            {track.album && !track.isLiveStream ? ` · ${track.album}` : ''}
          </div>
          {reasonSubtitle && (
            <div className="truncate text-[11px] text-[var(--accent)]/90 mt-0.5">
              {reasonSubtitle}
            </div>
          )}
        </div>
      </button>

      {/* BPM / Key columns */}
      {showBpmKey && !track.isLiveStream && (
        <div className="hidden xl:flex items-center gap-5 text-xs text-[var(--text-muted)] shrink-0">
          <span className="font-mono-num w-14 text-right">{track.bpm} BPM</span>
          <span className="font-mono-num w-12 text-right">
            {keyNotation === 'camelot' ? track.keyCamelot : track.keyStandard}
          </span>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleLike}
          className="rounded p-1.5 transition-colors hover:bg-[var(--bg-surface)]"
          aria-label={isLiked ? 'Unlike' : 'Like'}
        >
          <Heart
            className="h-3.5 w-3.5"
            style={{
              color: isLiked ? 'var(--accent)' : 'var(--text-muted)',
              fill: isLiked ? 'var(--accent)' : 'none',
            }}
          />
        </button>

        <button
          type="button"
          onClick={onAddToQueue}
          className="rounded p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
          title="Add to queue"
          aria-label="Add to queue"
        >
          <ListPlus className="h-3.5 w-3.5" />
        </button>

        {playlists.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="rounded p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              title="Add to playlist"
              aria-label="Add to playlist"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 top-8 z-30 w-44 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] py-1 shadow-xl">
                  <div className="px-3 py-1 text-[11px] font-medium text-[var(--text-muted)]">
                    Add to playlist
                  </div>
                  {playlists.map((pl) => (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => {
                        onAddToPlaylist(pl.id);
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center px-3 py-1.5 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)] truncate"
                    >
                      {pl.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="rounded p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-red-400"
            title="Remove"
            aria-label="Remove"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Duration */}
      <span className="font-mono-num w-11 text-right text-xs text-[var(--text-muted)] shrink-0">
        {track.isLiveStream ? 'LIVE' : formatTime(track.duration)}
      </span>
    </div>
  );
}
