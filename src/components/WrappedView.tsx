import { useMemo } from 'react';
import { ArrowLeft, Clock, Disc3, Play } from 'lucide-react';
import type { PlayEvent, Track } from '../types/music';
import { Artwork } from './Artwork';

interface WrappedViewProps {
  history: PlayEvent[];
  tracksMap: Record<string, Track>;
  likedCount: number;
  onBack: () => void;
  onPlayTrack: (track: Track) => void;
}

export function WrappedView({
  history,
  tracksMap,
  likedCount,
  onBack,
  onPlayTrack,
}: WrappedViewProps) {
  const topArtists = useMemo(() => {
    const counts = new Map<string, number>();
    for (const h of history) counts.set(h.artist, (counts.get(h.artist) || 0) + 1);
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [history]);

  const totalMinutes = useMemo(
    () => Math.round(history.reduce((acc, h) => acc + (h.listenedSeconds || 0), 0) / 60),
    [history]
  );

  const recentTracks = useMemo(() => {
    const seen = new Set<string>();
    const out: Track[] = [];
    for (const h of history) {
      if (seen.has(h.trackId)) continue;
      seen.add(h.trackId);
      const tr = tracksMap[h.trackId];
      if (tr) out.push(tr);
      if (out.length >= 20) break;
    }
    return out;
  }, [history, tracksMap]);

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
        Listening History & Wrapped
      </h1>

      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-4 text-center">
          <div className="font-display text-2xl font-bold text-[var(--accent)] tabular-nums">{totalMinutes}</div>
          <div className="text-xs text-[var(--text-muted)]">Minutes played</div>
        </div>
        <div className="glass-card rounded-2xl p-4 text-center">
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{history.length}</div>
          <div className="text-xs text-[var(--text-muted)]">Plays</div>
        </div>
        <div className="glass-card rounded-2xl p-4 text-center">
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{likedCount}</div>
          <div className="text-xs text-[var(--text-muted)]">Liked Songs</div>
        </div>
      </div>

      {topArtists.length > 0 && (
        <section className="glass-card rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)] inline-flex items-center gap-2">
            <Disc3 className="h-4 w-4 text-[var(--accent)]" />
            Top Artists
          </h2>
          <div className="space-y-2">
            {topArtists.map(([name, plays], i) => (
              <div key={name} className="flex items-center justify-between text-xs py-1">
                <span className="font-semibold text-[var(--text-primary)]">{i + 1}. {name}</span>
                <span className="font-mono-num text-[var(--text-muted)]">{plays} plays</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)] inline-flex items-center gap-2">
          <Clock className="h-4 w-4 text-[var(--accent)]" />
          Recently Played
        </h2>
        {recentTracks.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
            Play some songs to see your listening history and Wrapped summary.
          </div>
        ) : (
          <div className="space-y-1.5">
            {recentTracks.map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => onPlayTrack(tr)}
                className="glass-card flex w-full items-center gap-3 rounded-xl p-2.5 text-left hover:bg-[var(--bg-hover)]"
              >
                <Artwork src={tr.artworkUrl} alt={tr.title} className="h-11 w-11" rounded="rounded-lg" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-[var(--text-primary)]">{tr.title}</div>
                  <div className="truncate text-xs text-[var(--text-muted)]">{tr.artist}</div>
                </div>
                <Play className="h-4 w-4 text-[var(--accent)] shrink-0 mr-1" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
