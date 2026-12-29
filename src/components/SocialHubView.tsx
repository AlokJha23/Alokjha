import { useState } from 'react';
import { ArrowLeft, Loader2, Play, Radio, Sparkles, Users } from 'lucide-react';
import type { RegionConfig } from '../data/regions';
import { searchCatalog } from '../services/catalogApi';
import type { Track } from '../types/music';
import { Artwork } from './Artwork';

interface SocialHubViewProps {
  initialTab: 'blend' | 'jam';
  region: RegionConfig;
  currentTrack: Track | null;
  recentTracks: Track[];
  shareListeningActivity: boolean;
  onBack: () => void;
  onPlayTrack: (track: Track, list?: Track[]) => void;
  onSavePlaylist: (name: string, description: string, tracks: Track[]) => void;
  onNotify: (msg: string) => void;
}

interface JamRoom {
  id: string;
  name: string;
  host: string;
  participants: string[];
  tracks: { id: string; title: string; artist: string; artworkUrl?: string; addedBy: string }[];
}

export function SocialHubView({
  initialTab,
  region,
  currentTrack,
  recentTracks,
  shareListeningActivity,
  onBack,
  onPlayTrack,
  onSavePlaylist,
  onNotify,
}: SocialHubViewProps) {
  const [tab, setTab] = useState<'blend' | 'jam'>(initialTab);
  const [friendName, setFriendName] = useState('');
  const [blendLoading, setBlendLoading] = useState(false);
  const [blendTracks, setBlendTracks] = useState<Track[]>([]);
  const [roomCode, setRoomCode] = useState('');
  const [room, setRoom] = useState<JamRoom | null>(null);
  const [jamLoading, setJamLoading] = useState(false);

  const generateBlend = async () => {
    const friend = friendName.trim() || 'Friend';
    setBlendLoading(true);
    try {
      const res = await searchCatalog(region.trendingQueries[0], 10, region.itunesCountry);
      const mixed = [...recentTracks.slice(0, 4), ...res.tracks.slice(0, 6)];
      const seen = new Set<string>();
      const unique = mixed.filter((tr) => {
        if (seen.has(tr.id)) return false;
        seen.add(tr.id);
        return true;
      });
      setBlendTracks(unique);
      onNotify(`Created Blend with ${friend}`);
    } finally {
      setBlendLoading(false);
    }
  };

  const createJam = async () => {
    setJamLoading(true);
    try {
      const r = await fetch('/api/jam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: 'Alok', name: `Alok's Jam` }),
      });
      if (r.ok) {
        const created = (await r.json()) as JamRoom;
        setRoom(created);
        onNotify(`Jam started! Room code: ${created.id}`);
      }
    } finally {
      setJamLoading(false);
    }
  };

  const joinJam = async () => {
    const code = roomCode.trim().toUpperCase();
    if (!code) return;
    setJamLoading(true);
    try {
      const r = await fetch(`/api/jam/${encodeURIComponent(code)}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Alok' }),
      });
      if (r.ok) {
        setRoom((await r.json()) as JamRoom);
        onNotify(`Joined Jam ${code}`);
      } else {
        onNotify('Jam room not found.');
      }
    } finally {
      setJamLoading(false);
    }
  };

  const addCurrentToJam = async () => {
    if (!room || !currentTrack) return;
    const r = await fetch(`/api/jam/${encodeURIComponent(room.id)}/tracks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: currentTrack.id,
        title: currentTrack.title,
        artist: currentTrack.artist,
        artworkUrl: currentTrack.artworkUrl,
        addedBy: 'Alok',
      }),
    });
    if (r.ok) {
      setRoom((await r.json()) as JamRoom);
      onNotify('Added current song to Jam.');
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
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          {tab === 'blend' ? 'Blend' : 'Jam Session'}
        </h1>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab('blend')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              tab === 'blend'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            Blend
          </button>
          <button
            type="button"
            onClick={() => setTab('jam')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              tab === 'jam'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            Jam
          </button>
        </div>
      </div>

      {tab === 'blend' ? (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <p className="text-xs text-[var(--text-secondary)]">
              Combine your taste with a friend to build a shared playlist.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                placeholder="Friend's name…"
                className="flex-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                disabled={blendLoading}
                onClick={() => void generateBlend()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[var(--accent-contrast)]"
              >
                {blendLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Create Blend
              </button>
            </div>
          </div>

          {blendTracks.length > 0 && (
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Alok + {friendName.trim() || 'Friend'} Blend
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    onSavePlaylist(
                      `Alok + ${friendName.trim() || 'Friend'} Blend`,
                      'Combined taste playlist',
                      blendTracks
                    )
                  }
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  Save to Library
                </button>
              </div>
              <div className="space-y-1.5">
                {blendTracks.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => onPlayTrack(tr, blendTracks)}
                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[var(--bg-hover)]"
                  >
                    <Artwork src={tr.artworkUrl} alt={tr.title} className="h-10 w-10" rounded="rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-[var(--text-primary)]">{tr.title}</div>
                      <div className="truncate text-xs text-[var(--text-muted)]">{tr.artist}</div>
                    </div>
                    <Play className="h-4 w-4 text-[var(--accent)]" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={jamLoading}
                onClick={() => void createJam()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[var(--accent-contrast)]"
              >
                <Radio className="h-4 w-4" />
                Start a Jam
              </button>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                placeholder="Room code…"
                className="w-36 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs text-[var(--text-primary)] uppercase"
              />
              <button
                type="button"
                onClick={() => void joinJam()}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)]"
              >
                Join
              </button>
            </div>

            {room && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      {room.name} · Code: <span className="font-mono-num text-[var(--accent)]">{room.id}</span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      <Users className="inline h-3 w-3 mr-1" />
                      {room.participants.join(', ')}
                    </div>
                  </div>
                  {currentTrack && (
                    <button
                      type="button"
                      onClick={() => void addCurrentToJam()}
                      className="rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-contrast)]"
                    >
                      Add current song
                    </button>
                  )}
                </div>
                {room.tracks.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {room.tracks.map((tr) => (
                      <div key={tr.id} className="flex items-center justify-between text-xs py-1">
                        <span className="truncate font-medium text-[var(--text-primary)]">{tr.title} — {tr.artist}</span>
                        <span className="text-[var(--text-muted)] shrink-0 ml-2">by {tr.addedBy}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-1">
            <div className="text-sm font-semibold text-[var(--text-primary)]">Friend Activity</div>
            <p className="text-xs text-[var(--text-muted)]">
              {shareListeningActivity
                ? 'Listening activity sharing is on. Connect friends in a Jam session to listen together.'
                : 'Listening activity sharing is turned off in Settings › Privacy & Social.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
