import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Disc3,
  Download,
  EyeOff,
  Flag,
  Heart,
  Info,
  Languages,
  ListMusic,
  ListPlus,
  Loader2,
  Mic2,
  Moon,
  MoreHorizontal,
  Pause,
  Play,
  Radio,
  Repeat,
  Repeat1,
  Share2,
  Shuffle,
  SkipBack,
  SkipForward,
  Speaker,
  User,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import { formatTime, romanizeText } from '../data/presets';
import type { LyricLine, Playlist, RepeatMode, Track } from '../types/music';
import { Artwork } from './Artwork';

interface SongDnaResult {
  story: string;
  songwriters: string[];
  producers: string[];
  influences: string[];
  moodTags: string[];
  releaseContext?: string;
}

interface LyricsDrawerProps {
  open: boolean;
  track: Track | null;
  isPlaying: boolean;
  isBuffering: boolean;
  isLiked: boolean;
  isDownloaded: boolean;
  isHidden: boolean;
  isExcludedTaste: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  currentTime: number;
  duration: number;
  playbackSpeed: number;
  animatedCanvas: boolean;
  sleepLabel: string | null;
  sleepMode: 'off' | 'track' | 'timer';
  playlists: Playlist[];
  synced: LyricLine[];
  plain: string;
  instrumental: boolean;
  lyricsLoading: boolean;
  usingYouTube: boolean;
  videoVisible: boolean;
  romanizeLyrics: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleLike: () => void;
  onToggleDownload: () => void;
  onToggleQueue: () => void;
  onAddToQueue: () => void;
  onAddToPlaylist: (playlistId: string) => void;
  onShareTrack: () => void;
  onShareLyrics: (text: string) => void;
  onSetSpeed: (speed: number) => void;
  onSetSleepTimer: (minutes: number | 'track' | 'off') => void;
  onToggleVideo: () => void;
  onToggleRomanize: () => void;
  onOpenConnect: () => void;
  onOpenArtist: (artistName: string) => void;
  onOpenAlbum: (albumTitle: string, artistName: string, artworkUrl?: string) => void;
  onStartSongRadio: (track: Track) => void;
  onHideSong: (track: Track) => void;
  onExcludeFromTaste: (track: Track) => void;
  onReportContent: (track: Track) => void;
  onSeek: (time: number) => void;
  onClose: () => void;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

export function LyricsDrawer({
  open,
  track,
  isPlaying,
  isBuffering,
  isLiked,
  isDownloaded,
  isHidden,
  isExcludedTaste,
  shuffle,
  repeat,
  currentTime,
  duration,
  playbackSpeed,
  animatedCanvas,
  sleepLabel,
  sleepMode,
  playlists,
  synced,
  plain,
  instrumental,
  lyricsLoading,
  usingYouTube,
  videoVisible,
  romanizeLyrics,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleShuffle,
  onCycleRepeat,
  onToggleLike,
  onToggleDownload,
  onToggleQueue,
  onAddToQueue,
  onAddToPlaylist,
  onShareTrack,
  onShareLyrics,
  onSetSpeed,
  onSetSleepTimer,
  onToggleVideo,
  onToggleRomanize,
  onOpenConnect,
  onOpenArtist,
  onOpenAlbum,
  onStartSongRadio,
  onHideSong,
  onExcludeFromTaste,
  onReportContent,
  onSeek,
  onClose,
}: LyricsDrawerProps) {
  const [lyricsMode, setLyricsMode] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [dnaOpen, setDnaOpen] = useState(false);
  const [dnaLoading, setDnaLoading] = useState(false);
  const [dnaData, setDnaData] = useState<SongDnaResult | null>(null);
  const [dnaError, setDnaError] = useState<string | null>(null);
  const activeLineRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setMoreOpen(false);
    setDnaOpen(false);
    setDnaData(null);
    setDnaError(null);
  }, [track?.id]);

  const activeIdx = useMemo(() => {
    if (synced.length === 0) return -1;
    let idx = -1;
    for (let i = 0; i < synced.length; i++) {
      if (currentTime >= synced[i].time - 0.15) idx = i;
      else break;
    }
    return idx;
  }, [synced, currentTime]);

  useEffect(() => {
    if (open && lyricsMode) {
      activeLineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIdx, open, lyricsMode]);

  if (!open || !track) return null;

  const effectiveDuration = duration > 0 ? duration : track.duration || 0;
  const isLive = Boolean(track.isLiveStream);

  const openSongCredits = async () => {
    setMoreOpen(false);
    setDnaOpen(true);
    if (dnaData || dnaLoading) return;
    setDnaLoading(true);
    setDnaError(null);
    try {
      const r = await fetch('/api/ai/song-dna', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: track.title,
          artist: track.artist,
          album: track.album,
        }),
      });
      if (!r.ok) throw new Error('Could not load song credits.');
      const data = (await r.json()) as SongDnaResult;
      setDnaData(data);
    } catch {
      setDnaError('Could not load song credits right now.');
    } finally {
      setDnaLoading(false);
    }
  };

  const formatLine = (text: string) => (romanizeLyrics ? romanizeText(text) : text);

  const currentLyricExcerpt = () => {
    if (synced.length > 0 && activeIdx >= 0) {
      return synced
        .slice(Math.max(0, activeIdx - 1), activeIdx + 3)
        .map((l) => formatLine(l.text))
        .join('\n');
    }
    if (plain) return formatLine(plain).slice(0, 280);
    return `${track.title} — ${track.artist}`;
  };

  const renderLyricsBody = () => (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-2 pb-2">
        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          Synced Lyrics
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleRomanize}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium border ${
              romanizeLyrics
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-white/10 text-[var(--text-secondary)]'
            }`}
          >
            <Languages className="h-3 w-3" />
            Romanize
          </button>
          <button
            type="button"
            onClick={() => onShareLyrics(currentLyricExcerpt())}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-white/10 px-3 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-white/20"
          >
            <Share2 className="h-3 w-3" />
            Share Lyrics
          </button>
        </div>
      </div>

      {isLive ? (
        <p className="py-12 text-center text-sm text-[var(--text-secondary)]">
          Live streams do not have synced lyrics.
        </p>
      ) : lyricsLoading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--text-secondary)]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--accent)]" />
          Loading synced lyrics…
        </div>
      ) : instrumental ? (
        <p className="py-12 text-center text-sm text-[var(--text-secondary)]">
          Instrumental track.
        </p>
      ) : synced.length > 0 ? (
        <div className="space-y-5 pb-12">
          {synced.map((line, idx) => {
            const isActive = idx === activeIdx;
            const distance = activeIdx >= 0 ? Math.abs(idx - activeIdx) : 0;
            return (
              <button
                key={`${line.time}-${idx}`}
                ref={isActive ? activeLineRef : undefined}
                type="button"
                onClick={() => onSeek(line.time)}
                className={`block w-full text-left font-display text-2xl sm:text-3xl font-bold leading-snug transition-all duration-300 ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : distance === 1
                    ? 'text-[var(--text-secondary)] opacity-60 hover:opacity-100'
                    : 'text-[var(--text-muted)] opacity-35 hover:opacity-90'
                }`}
                style={isActive ? { color: 'var(--accent)' } : undefined}
              >
                {formatLine(line.text)}
              </button>
            );
          })}
        </div>
      ) : plain ? (
        <div className="whitespace-pre-line font-display text-xl leading-relaxed text-[var(--text-primary)] pb-12">
          {formatLine(plain)}
        </div>
      ) : (
        <p className="py-12 text-center text-sm text-[var(--text-secondary)]">
          Lyrics are not available for this track yet.
        </p>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-[var(--bg-canvas)] safe-top safe-bottom">
      {/* Lightweight Canvas Backdrop */}
      {animatedCanvas && track.artworkUrl ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={track.artworkUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full scale-110 object-cover blur-[28px] opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/65 to-black/88" />
        </div>
      ) : (
        <div aria-hidden="true" className="liquid-backdrop opacity-90" />
      )}

      {/* Header: Down Arrow, Now Playing + Album, Device/Connect, More Options */}
      <header className="relative z-20 flex items-center justify-between gap-2 px-4 py-3 sm:px-8 border-b border-[var(--border-subtle)] bg-black/35">
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]"
          aria-label="Minimize Full Player"
        >
          <ChevronDown className="h-6 w-6" />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <div className="text-[11px] font-medium text-[var(--text-muted)]">
            {sleepLabel ? `Sleep timer · ${sleepLabel}` : 'Now Playing'}
          </div>
          <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
            {track.album || track.artist}
          </div>
        </div>

        <div className="relative flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenConnect}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]"
            aria-label="Connect to a device"
          >
            <Speaker className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]"
            aria-label="More Options"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>

          {moreOpen && (
            <div className="glass-floating absolute right-0 top-12 z-50 w-64 rounded-2xl p-2 shadow-2xl space-y-0.5 max-h-[75dvh] overflow-y-auto">
              <button
                type="button"
                onClick={() => {
                  onAddToQueue();
                  setMoreOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-white/10"
              >
                <ListPlus className="h-4 w-4 text-[var(--accent)]" />
                Add to Queue
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleDownload();
                  setMoreOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-white/10"
              >
                <Download
                  className="h-4 w-4"
                  style={{ color: isDownloaded ? 'var(--accent)' : undefined }}
                />
                {isDownloaded ? 'Remove from Downloads' : 'Save to Downloads'}
              </button>

              <button
                type="button"
                onClick={() => {
                  onStartSongRadio(track);
                  setMoreOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-white/10"
              >
                <Radio className="h-4 w-4 text-[var(--accent)]" />
                Go to Song Radio
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenArtist(track.artist);
                  setMoreOpen(false);
                  onClose();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-white/10"
              >
                <User className="h-4 w-4" />
                Go to Artist
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenAlbum(track.album || track.title, track.artist, track.artworkUrl);
                  setMoreOpen(false);
                  onClose();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-white/10"
              >
                <Disc3 className="h-4 w-4" />
                Go to Album
              </button>

              <button
                type="button"
                onClick={() => void openSongCredits()}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-white/10"
              >
                <Info className="h-4 w-4 text-[var(--accent)]" />
                Song Credits & SongDNA
              </button>

              {usingYouTube && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleVideo();
                    setMoreOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-white/10"
                >
                  {videoVisible ? (
                    <VideoOff className="h-4 w-4 text-[var(--accent)]" />
                  ) : (
                    <Video className="h-4 w-4" />
                  )}
                  {videoVisible ? 'Hide Video' : 'Show Video'}
                </button>
              )}

              <div className="my-1 border-t border-[var(--border-subtle)] pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onHideSong(track);
                    setMoreOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]"
                >
                  <EyeOff className="h-4 w-4" />
                  {isHidden ? 'Unhide Song' : 'Hide Song'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExcludeFromTaste(track);
                    setMoreOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]"
                >
                  <Info className="h-4 w-4" />
                  {isExcludedTaste ? 'Include in Taste Profile' : 'Exclude from Taste Profile'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReportContent(track);
                    setMoreOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10"
                >
                  <Flag className="h-4 w-4" />
                  Report Content
                </button>
              </div>

              {/* Playback Speed */}
              <div className="my-1 border-t border-[var(--border-subtle)] px-3 pt-2 pb-1">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Playback Speed
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SPEED_OPTIONS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => onSetSpeed(sp)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums ${
                        playbackSpeed === sp
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                          : 'bg-white/10 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {sp}×
                    </button>
                  ))}
                </div>
              </div>

              {/* Sleep Timer */}
              <div className="my-1 border-t border-[var(--border-subtle)] px-3 pt-2 pb-1">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Moon className="h-3 w-3" />
                    Sleep Timer
                  </span>
                  {sleepLabel && <span className="text-[var(--accent)]">{sleepLabel}</span>}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {([15, 30, 60] as const).map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => onSetSleepTimer(mins)}
                      className="rounded-lg bg-white/10 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-white/20 tabular-nums"
                    >
                      {mins}m
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onSetSleepTimer('track')}
                    className={`col-span-2 rounded-lg py-1 text-[11px] font-medium ${
                      sleepMode === 'track'
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'bg-white/10 text-[var(--text-primary)] hover:bg-white/20'
                    }`}
                  >
                    End of track
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetSleepTimer('off')}
                    className={`rounded-lg py-1 text-[11px] font-medium ${
                      sleepMode === 'off'
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'bg-white/10 text-[var(--text-muted)] hover:bg-white/20'
                    }`}
                  >
                    Off
                  </button>
                </div>
              </div>

              {playlists.length > 0 && (
                <>
                  <div className="my-1 border-t border-[var(--border-subtle)] px-3 pt-2 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Add to Playlist
                  </div>
                  <div className="max-h-32 overflow-y-auto space-y-0.5">
                    {playlists.map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => {
                          onAddToPlaylist(pl.id);
                          setMoreOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]"
                      >
                        <span className="truncate">{pl.name}</span>
                        <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
                          {pl.trackIds.length}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-6 sm:px-10">
        {lyricsMode ? (
          <div className="w-full max-w-2xl flex-1 overflow-y-auto py-2">
            {renderLyricsBody()}
          </div>
        ) : (
          <div className="flex w-full max-w-md flex-col items-center gap-6">
            <Artwork
              src={track.artworkUrl}
              alt={track.title}
              isRadio={isLive}
              className="w-64 h-64 sm:w-80 sm:h-80 shadow-2xl"
              rounded="rounded-2xl"
            />

            <div className="flex w-full items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate font-display text-2xl font-bold text-[var(--text-primary)]">
                  {track.title}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    onOpenArtist(track.artist);
                    onClose();
                  }}
                  className="block max-w-full truncate text-sm text-[var(--text-secondary)] hover:underline text-left"
                >
                  {track.artist}
                </button>
              </div>
              <button
                type="button"
                onClick={onToggleLike}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10"
                aria-label={isLiked ? 'Unlike' : 'Like'}
              >
                <Heart
                  className="h-6 w-6"
                  style={{
                    color: isLiked ? 'var(--accent)' : 'var(--text-secondary)',
                    fill: isLiked ? 'var(--accent)' : 'none',
                  }}
                />
              </button>
            </div>
          </div>
        )}

        {/* Controls Footer */}
        <div className="w-full max-w-md space-y-4 pt-4 shrink-0">
          <div className="space-y-1.5">
            <input
              type="range"
              className="sonora-range w-full"
              min={0}
              max={isLive ? 1 : Math.max(1, effectiveDuration)}
              step={0.1}
              value={isLive ? 1 : Math.min(currentTime, Math.max(1, effectiveDuration))}
              disabled={isLive}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Progress Bar"
            />
            <div className="flex justify-between font-mono-num text-[11px] text-[var(--text-muted)]">
              <span>{formatTime(currentTime)}</span>
              <span>{isLive ? 'LIVE' : formatTime(effectiveDuration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={onToggleShuffle}
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
              style={{ color: shuffle ? 'var(--accent)' : 'var(--text-muted)' }}
              aria-label="Shuffle"
            >
              <Shuffle className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onPrev}
              className="flex h-12 w-12 items-center justify-center rounded-full text-[var(--text-primary)] hover:bg-white/10"
              aria-label="Previous"
            >
              <SkipBack className="h-6 w-6 fill-current" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-black shadow-xl active:scale-95 transition-transform"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isBuffering ? (
                <Loader2 className="h-7 w-7 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-7 w-7 fill-current" />
              ) : (
                <Play className="h-7 w-7 fill-current ml-1" />
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              className="flex h-12 w-12 items-center justify-center rounded-full text-[var(--text-primary)] hover:bg-white/10"
              aria-label="Next"
            >
              <SkipForward className="h-6 w-6 fill-current" />
            </button>
            <button
              type="button"
              onClick={onCycleRepeat}
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
              style={{ color: repeat !== 'off' ? 'var(--accent)' : 'var(--text-muted)' }}
              aria-label="Repeat"
            >
              {repeat === 'one' ? <Repeat1 className="h-5 w-5" /> : <Repeat className="h-5 w-5" />}
            </button>
          </div>

          <div className="flex items-center justify-around pt-1 text-[var(--text-secondary)]">
            <button
              type="button"
              onClick={() => setLyricsMode((m) => !m)}
              className="flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium hover:bg-white/10"
              style={{ color: lyricsMode ? 'var(--accent)' : undefined }}
              aria-label="Lyrics"
            >
              <Mic2 className="h-4.5 w-4.5" />
              <span>Lyrics</span>
            </button>
            <button
              type="button"
              onClick={onToggleQueue}
              className="flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium hover:bg-white/10 hover:text-[var(--text-primary)]"
              aria-label="Queue"
            >
              <ListMusic className="h-4.5 w-4.5" />
              <span>Queue</span>
            </button>
            <button
              type="button"
              onClick={onOpenConnect}
              className="flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium hover:bg-white/10 hover:text-[var(--text-primary)]"
              aria-label="Connect"
            >
              <Speaker className="h-4.5 w-4.5" />
              <span>Connect</span>
            </button>
            <button
              type="button"
              onClick={onShareTrack}
              className="flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium hover:bg-white/10 hover:text-[var(--text-primary)]"
              aria-label="Share"
            >
              <Share2 className="h-4.5 w-4.5" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Song Credits / SongDNA Modal */}
      {dnaOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setDnaOpen(false)}
        >
          <div
            className="glass-floating w-full max-w-md max-h-[80dvh] overflow-y-auto rounded-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Song Credits & SongDNA
              </h3>
              <button
                type="button"
                onClick={() => setDnaOpen(false)}
                className="rounded-full p-1 text-[var(--text-muted)] hover:bg-white/10"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {dnaLoading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-[var(--text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
                Loading song credits…
              </div>
            ) : dnaError ? (
              <p className="text-xs text-[var(--text-secondary)]">{dnaError}</p>
            ) : dnaData ? (
              <div className="space-y-4 text-xs">
                <p className="leading-relaxed text-[var(--text-secondary)]">{dnaData.story}</p>
                {dnaData.songwriters.length > 0 && (
                  <div>
                    <div className="font-semibold text-[var(--text-primary)] mb-1">
                      Songwriters
                    </div>
                    <div className="text-[var(--text-secondary)]">
                      {dnaData.songwriters.join(', ')}
                    </div>
                  </div>
                )}
                {dnaData.producers.length > 0 && (
                  <div>
                    <div className="font-semibold text-[var(--text-primary)] mb-1">
                      Producers
                    </div>
                    <div className="text-[var(--text-secondary)]">
                      {dnaData.producers.join(', ')}
                    </div>
                  </div>
                )}
                {dnaData.influences.length > 0 && (
                  <div>
                    <div className="font-semibold text-[var(--text-primary)] mb-1">
                      Influences
                    </div>
                    <div className="text-[var(--text-secondary)]">
                      {dnaData.influences.join(', ')}
                    </div>
                  </div>
                )}
                {dnaData.moodTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {dnaData.moodTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
