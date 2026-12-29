import { useState } from 'react';
import { ArrowLeft, Loader2, Play, Sparkles, Wand2 } from 'lucide-react';
import type { RegionConfig } from '../data/regions';
import { searchCatalog } from '../services/catalogApi';
import type { Track } from '../types/music';
import { Artwork } from './Artwork';

interface AiFeaturesViewProps {
  initialTab: 'dj' | 'playlist';
  region: RegionConfig;
  recentTracks: Track[];
  onBack: () => void;
  onPlayTrack: (track: Track, list?: Track[]) => void;
  onSavePlaylist: (name: string, description: string, tracks: Track[]) => void;
  onNotify: (msg: string) => void;
}

export function AiFeaturesView({
  initialTab,
  region,
  recentTracks,
  onBack,
  onPlayTrack,
  onSavePlaylist,
  onNotify,
}: AiFeaturesViewProps) {
  const [tab, setTab] = useState<'dj' | 'playlist'>(initialTab);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionNote, setSessionNote] = useState('');
  const [tracks, setTracks] = useState<Track[]>([]);

  const resolveAiTracks = async (rawTracks: { title: string; artist: string }[]) => {
    const resolved: Track[] = [];
    for (const item of rawTracks.slice(0, 8)) {
      try {
        const res = await searchCatalog(`${item.artist} ${item.title}`, 2, region.itunesCountry);
        if (res.tracks[0]) resolved.push(res.tracks[0]);
      } catch {
        // skip unmatched
      }
    }
    return resolved;
  };

  const runAiPlaylist = async (text: string) => {
    const q = text.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      const r = await fetch('/api/ai/playlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          regionName: region.name,
          regionLanguages: region.aiLanguageHint,
        }),
      });
      const data = await r.json();
      if (!r.ok) {
        setError(data?.error || 'Could not generate AI playlist.');
        return;
      }
      setSessionTitle(data.title || q);
      setSessionNote(data.description || '');
      const list = await resolveAiTracks(Array.isArray(data.tracks) ? data.tracks : []);
      setTracks(list);
      if (list.length === 0) setError('No playable tracks matched. Try another prompt.');
    } catch {
      setError('Could not reach AI playlist service.');
    } finally {
      setLoading(false);
    }
  };

  const runAiDj = async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch('/api/ai/dj', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          regionName: region.name,
          regionLanguages: region.aiLanguageHint,
          history: recentTracks.slice(0, 8).map((tr) => `${tr.artist} - ${tr.title}`),
        }),
      });
      const data = await r.json();
      if (!r.ok) {
        setError(data?.error || 'Could not start AI DJ session.');
        return;
      }
      setSessionTitle(data.sessionTitle || `AI DJ · ${region.name}`);
      setSessionNote(data.intro || '');
      const list = await resolveAiTracks(Array.isArray(data.tracks) ? data.tracks : []);
      setTracks(list);
    } catch {
      setError('Could not reach AI DJ service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-3xl">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {tab === 'dj' ? 'Your AI DJ' : 'AI Playlist'}
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Region-personalized for {region.name}
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab('dj')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              tab === 'dj'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            AI DJ
          </button>
          <button
            type="button"
            onClick={() => setTab('playlist')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              tab === 'playlist'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            AI Playlist
          </button>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              tab === 'dj'
                ? 'Optional mood or artist request…'
                : 'Describe your playlist (e.g. relaxing night music)…'
            }
            className="flex-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => (tab === 'dj' ? void runAiDj() : void runAiPlaylist(prompt))}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-contrast)] disabled:opacity-50 whitespace-nowrap"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : tab === 'dj' ? <Sparkles className="h-4 w-4" /> : <Wand2 className="h-4 w-4" />}
            {tab === 'dj' ? 'Start DJ' : 'Generate'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {region.aiPlaylistPrompts.slice(0, 4).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPrompt(p);
                if (tab === 'playlist') void runAiPlaylist(p);
              }}
              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="glass-card rounded-xl p-4 text-xs text-red-400">
          {error}
        </div>
      )}

      {tracks.length > 0 && (
        <section className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">{sessionTitle}</h2>
              {sessionNote && <p className="mt-1 text-xs text-[var(--text-secondary)]">{sessionNote}</p>}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onPlayTrack(tracks[0], tracks)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-[var(--accent-contrast)]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Play All
              </button>
              <button
                type="button"
                onClick={() => {
                  onSavePlaylist(sessionTitle || 'AI Playlist', sessionNote, tracks);
                  onNotify('Saved to Your Library.');
                }}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              >
                Save Playlist
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {tracks.map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => onPlayTrack(tr, tracks)}
                className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[var(--bg-hover)]"
              >
                <Artwork src={tr.artworkUrl} alt={tr.title} className="h-11 w-11" rounded="rounded-lg" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-[var(--text-primary)]">{tr.title}</div>
                  <div className="truncate text-xs text-[var(--text-muted)]">{tr.artist}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
