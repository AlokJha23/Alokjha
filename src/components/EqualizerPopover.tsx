import { RotateCcw, X } from 'lucide-react';
import { EQ_LABELS, EQ_PRESETS } from '../data/presets';

interface EqualizerPopoverProps {
  open: boolean;
  bands: number[];
  preset: string;
  playbackSpeed: number;
  normalize: boolean;
  onChangeBand: (index: number, gain: number) => void;
  onSelectPreset: (name: string) => void;
  onSpeedChange: (speed: number) => void;
  onToggleNormalize: () => void;
  onClose: () => void;
}

export function EqualizerPopover({
  open,
  bands,
  preset,
  playbackSpeed,
  normalize,
  onChangeBand,
  onSelectPreset,
  onSpeedChange,
  onToggleNormalize,
  onClose,
}: EqualizerPopoverProps) {
  if (!open) return null;

  return (
    <div className="glass-floating fixed bottom-[104px] right-4 sm:right-6 z-40 w-[min(460px,calc(100vw-2rem))] rounded-2xl p-5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
        <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
          10-band equalizer
        </h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectPreset('Flat')}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3 w-3" /> Flat
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            aria-label="Close equalizer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {Object.keys(EQ_PRESETS).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => onSelectPreset(name)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              preset === name
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Vertical sliders */}
      <div className="mt-5 grid grid-cols-10 gap-1.5 items-center text-center">
        {bands.map((gain, idx) => (
          <div key={EQ_LABELS[idx]} className="flex flex-col items-center gap-2">
            <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
              {gain > 0 ? `+${gain}` : gain}
            </span>
            <div className="flex h-28 items-center justify-center">
              <input
                type="range"
                min={-12}
                max={12}
                step={0.5}
                value={gain}
                onChange={(e) => onChangeBand(idx, Number(e.target.value))}
                className="sonora-range w-24 -rotate-90"
                aria-label={`${EQ_LABELS[idx]} Hz`}
              />
            </div>
            <span className="font-mono-num text-[10px] text-[var(--text-secondary)]">
              {EQ_LABELS[idx]}
            </span>
          </div>
        ))}
      </div>

      {/* Speed & Normalization */}
      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
        <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
          <span>Speed</span>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.05}
            value={playbackSpeed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="sonora-range w-24"
          />
          <span className="font-mono-num text-[var(--text-primary)] w-10">
            {playbackSpeed.toFixed(2)}×
          </span>
        </label>

        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={normalize}
            onChange={onToggleNormalize}
            className="h-3.5 w-3.5 accent-[var(--accent)]"
          />
          Normalize
        </label>
      </div>
      <p className="mt-2 text-[11px] text-[var(--text-muted)]">
        EQ filters apply live to local audio files played through Web Audio.
      </p>
    </div>
  );
}
