import { ArrowDown, ArrowUp, Plus, Trash2, Wand2, X } from 'lucide-react';
import { formatTime } from '../data/presets';
import type { QueueSlot, Track } from '../types/music';
import { Artwork } from './Artwork';

interface QueueDrawerProps {
  open: boolean;
  queues: QueueSlot[];
  activeQueueId: string;
  tracksMap: Record<string, Track>;
  onSelectQueue: (id: string) => void;
  onCreateQueue: () => void;
  onPlayIndex: (idx: number) => void;
  onMoveItem: (from: number, to: number) => void;
  onRemoveIndex: (idx: number) => void;
  onClearQueue: () => void;
  onSmartReorderQueue: () => void;
  onClose: () => void;
}

export function QueueDrawer({
  open,
  queues,
  activeQueueId,
  tracksMap,
  onSelectQueue,
  onCreateQueue,
  onPlayIndex,
  onMoveItem,
  onRemoveIndex,
  onClearQueue,
  onSmartReorderQueue,
  onClose,
}: QueueDrawerProps) {
  if (!open) return null;

  const activeQueue = queues.find((q) => q.id === activeQueueId) || queues[0];
  const items = activeQueue.trackIds.map((id) => tracksMap[id]).filter(Boolean);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Dismissible backdrop */}
      <button
        type="button"
        aria-label="Close queue backdrop"
        onClick={onClose}
        className="absolute inset-0 bg-black/50"
      />
      <aside
        role="dialog"
        aria-label="Playback queues"
        className="glass-floating relative z-10 m-2 sm:m-3 flex h-[calc(100dvh-1rem)] sm:h-[calc(100dvh-1.5rem)] w-[calc(100vw-1rem)] max-w-sm flex-col rounded-2xl overflow-hidden safe-top safe-bottom"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Playback queues
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            aria-label="Close queue"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

      {/* Multi-queue Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[var(--border-subtle)] px-4 py-2.5">
        {queues.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => onSelectQueue(q.id)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              q.id === activeQueue.id
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {q.name} ({q.trackIds.length})
          </button>
        ))}
        {queues.length < 5 && (
          <button
            type="button"
            onClick={onCreateQueue}
            className="rounded-md border border-dashed border-[var(--border-strong)] p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
            title="New named queue"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-subtle)]">
        <button
          type="button"
          disabled={items.length < 3}
          onClick={onSmartReorderQueue}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline disabled:opacity-40"
        >
          <Wand2 className="h-3.5 w-3.5" />
          Smart reorder
        </button>
        <button
          type="button"
          disabled={items.length === 0}
          onClick={onClearQueue}
          className="text-xs text-[var(--text-muted)] hover:text-red-400 disabled:opacity-40"
        >
          Clear queue
        </button>
      </div>

      {/* Track List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {items.length === 0 ? (
          <div className="py-16 text-center text-xs text-[var(--text-muted)]">
            This queue is empty. Play a song or add tracks with the queue button.
          </div>
        ) : (
          items.map((track, idx) => {
            const current = idx === activeQueue.currentIndex;
            return (
              <div
                key={`${track.id}-${idx}`}
                className={`group flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors ${
                  current
                    ? 'bg-[var(--accent-soft)] border border-[var(--accent-ring)]'
                    : 'hover:bg-[var(--bg-hover)] border border-transparent'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onPlayIndex(idx)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <Artwork
                    src={track.artworkUrl}
                    alt={track.title}
                    isRadio={track.isLiveStream}
                    className="h-9 w-9"
                  />
                  <div className="min-w-0 flex-1">
                    <div
                      className="truncate text-xs font-semibold"
                      style={{ color: current ? 'var(--accent)' : 'var(--text-primary)' }}
                    >
                      {track.title}
                    </div>
                    <div className="truncate text-[11px] text-[var(--text-secondary)]">
                      {track.artist} · {track.isLiveStream ? 'LIVE' : formatTime(track.duration)}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-0.5 shrink-0 opacity-70 group-hover:opacity-100">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onMoveItem(idx, idx - 1)}
                    className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-25"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => onMoveItem(idx, idx + 1)}
                    className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-25"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveIndex(idx)}
                    className="rounded p-1 text-[var(--text-muted)] hover:text-red-400"
                    aria-label="Remove from queue"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
      </aside>
    </div>
  );
}
