import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Laptop, Smartphone, Speaker, X } from 'lucide-react';
import { AiFeaturesView } from './components/AiFeaturesView';
import { AlbumView } from './components/AlbumView';
import { ArtistView } from './components/ArtistView';
import { BottomPlayer } from './components/BottomPlayer';
import { ConfirmModal } from './components/ConfirmModal';
import { EqualizerPopover } from './components/EqualizerPopover';
import { HomeView } from './components/HomeView';
import { LibraryView } from './components/LibraryView';
import { LyricsDrawer } from './components/LyricsDrawer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { QueueDrawer } from './components/QueueDrawer';
import { SearchView } from './components/SearchView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { SocialHubView } from './components/SocialHubView';
import { WrappedView } from './components/WrappedView';
import { I18N } from './data/i18n';
import { EQ_PRESETS, smartReorderTracks } from './data/presets';
import { getRegionConfig, REGION_CONFIGS } from './data/regions';
import { applyThemeToDocument } from './data/themes';
import { audioEngine } from './services/audioEngine';
import {
  fetchAudiusTrending,
  fetchLyrics,
  fetchTopCharts,
  matchYouTubeVideos,
  searchCatalog,
} from './services/catalogApi';
import {
  fetchRecommendations,
  sendRecommendationFeedback,
} from './services/recommendationApi';
import {
  buildLanguageScopedSearchQuery,
  classifyTrack,
} from './services/songIntelligence';
import { createInitialState, loadState, saveState } from './services/storage';
import { youtubeBridge } from './services/youtubeBridge';
import type {
  AlbumSummary,
  AppSettings,
  ArtistSummary,
  LyricLine,
  NavView,
  OnboardingPreferences,
  Playlist,
  PlaylistFolder,
  RegionCode,
  SkipEvent,
  SongLanguage,
  StoredState,
  Track,
  VideoCandidate,
} from './types/music';

export default function App() {
  const [state, setState] = useState<StoredState>(() => loadState());
  const [activeView, setActiveView] = useState<NavView>('home');
  const [prevView, setPrevView] = useState<NavView>('home');
  const [searchSeedQuery, setSearchSeedQuery] = useState('');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [activeArtist, setActiveArtist] = useState<ArtistSummary | null>(null);
  const [activeAlbum, setActiveAlbum] = useState<AlbumSummary | null>(null);
  const [aiTab, setAiTab] = useState<'dj' | 'playlist'>('dj');
  const [socialTab, setSocialTab] = useState<'blend' | 'jam'>('blend');

  // Overlays & modals
  const [fullPlayerOpen, setFullPlayerOpen] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [eqOpen, setEqOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<'this' | 'mobile' | 'speaker'>('this');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [newPlaylistModalOpen, setNewPlaylistModalOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistCollab, setNewPlaylistCollab] = useState(false);
  const [newFolderModalOpen, setNewFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Sleep timer state
  const [sleepEndsAt, setSleepEndsAt] = useState<number | null>(null);
  const [sleepEndOfTrack, setSleepEndOfTrack] = useState(false);
  const [sleepTick, setSleepTick] = useState(() => Date.now());

  // Unified playback state (HTML5 audio OR YouTube full-track stream)
  const [playbackEngine, setPlaybackEngine] = useState<'html5' | 'youtube'>('html5');
  const [videoCandidates, setVideoCandidates] = useState<VideoCandidate[]>([]);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Live synced lyrics state
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [syncedLyrics, setSyncedLyrics] = useState<LyricLine[]>([]);
  const [plainLyrics, setPlainLyrics] = useState('');
  const [lyricsInstrumental, setLyricsInstrumental] = useState(false);

  // Home live feed state
  const [trendingTracks, setTrendingTracks] = useState<Track[]>([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [trendingError, setTrendingError] = useState<string | null>(null);

  // Transient toast & refs
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const ytFailIndexRef = useRef<number>(0);
  const localFileInputRef = useRef<HTMLInputElement | null>(null);
  const lastPlayedSecRef = useRef<number>(0);
  const lastDurationRef = useRef<number>(0);
  const lastSeedLanguageRef = useRef<SongLanguage | undefined>(undefined);
  const autoplayFetchingRef = useRef<boolean>(false);

  const t = I18N[state.settings.language] || I18N.en;
  const activeRegion = useMemo(
    () => getRegionConfig(state.settings.region),
    [state.settings.region]
  );
  const likedSet = useMemo(() => new Set(state.likedIds), [state.likedIds]);
  const hiddenSet = useMemo(() => new Set(state.hiddenTrackIds), [state.hiddenTrackIds]);
  const excludedTasteSet = useMemo(
    () => new Set(state.excludedTasteTrackIds),
    [state.excludedTasteTrackIds]
  );
  const savedAlbumIds = useMemo(
    () => new Set(state.savedAlbums.map((a) => a.id)),
    [state.savedAlbums]
  );
  const savedPodcastIds = useMemo(
    () => new Set(state.savedPodcasts.map((a) => a.id)),
    [state.savedPodcasts]
  );
  const savedAudiobookIds = useMemo(
    () => new Set(state.savedAudiobooks.map((a) => a.id)),
    [state.savedAudiobooks]
  );
  const downloadedSet = useMemo(
    () => new Set(state.downloadedIds),
    [state.downloadedIds]
  );
  const followedArtistIds = useMemo(
    () => new Set(state.followedArtists.map((a) => a.id)),
    [state.followedArtists]
  );

  const sleepMode: 'off' | 'track' | 'timer' = sleepEndOfTrack
    ? 'track'
    : sleepEndsAt
    ? 'timer'
    : 'off';

  const sleepLabel = useMemo(() => {
    if (sleepEndOfTrack) return 'End of track';
    if (!sleepEndsAt) return null;
    const remSec = Math.max(0, Math.ceil((sleepEndsAt - sleepTick) / 1000));
    const m = Math.floor(remSec / 60);
    const s = remSec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }, [sleepEndOfTrack, sleepEndsAt, sleepTick]);

  const activeQueue = useMemo(
    () => state.queues.find((q) => q.id === state.activeQueueId) || state.queues[0],
    [state.queues, state.activeQueueId]
  );

  const currentTrack = useMemo(() => {
    const id = activeQueue.trackIds[activeQueue.currentIndex];
    return id ? state.tracks[id] || null : null;
  }, [activeQueue, state.tracks]);

  // Compute storage size only when Settings view is open (avoids expensive JSON.stringify on every tick)
  const storageBytes = useMemo(() => {
    if (activeView !== 'settings') return 0;
    try {
      return new Blob([JSON.stringify(state)]).size;
    } catch {
      return 0;
    }
  }, [activeView, state]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const navigateTo = useCallback(
    (view: NavView) => {
      setPrevView(activeView);
      setActiveView(view);
      if (view !== 'library') setSelectedPlaylistId(null);
    },
    [activeView]
  );

  // Debounce state persistence to localStorage so UI never stutters or hangs
  const latestStateRef = useRef<StoredState>(state);
  latestStateRef.current = state;
  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveState(state);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const flush = () => saveState(latestStateRef.current);
    window.addEventListener('beforeunload', flush);
    return () => window.removeEventListener('beforeunload', flush);
  }, []);

  // Apply theme, custom accent, scale, and title
  useEffect(() => {
    applyThemeToDocument(
      state.settings.theme,
      state.settings.customAccent,
      state.settings.uiScale
    );
    document.title = `${state.settings.branding.appName || 'Alok'} — Music Player`;
  }, [
    state.settings.theme,
    state.settings.customAccent,
    state.settings.uiScale,
    state.settings.branding.appName,
  ]);

  // Sync audio & YouTube engine settings
  useEffect(() => {
    audioEngine.setEqBands(state.settings.eqBands);
    audioEngine.setPlaybackSpeed(state.settings.playbackSpeed);
    audioEngine.setNormalize(state.settings.normalizeVolume);
    audioEngine.setMonoAudio(state.settings.monoAudio);
    audioEngine.setAudioBalance(state.settings.audioBalance);
    youtubeBridge.setPlaybackRate(state.settings.playbackSpeed);
  }, [
    state.settings.eqBands,
    state.settings.playbackSpeed,
    state.settings.normalizeVolume,
    state.settings.monoAudio,
    state.settings.audioBalance,
  ]);

  useEffect(() => {
    audioEngine.setVolume(0.85);
    youtubeBridge.setVolume(0.85);
  }, []);

  useEffect(() => {
    audioEngine.setExternalPlaying(playbackEngine === 'youtube' && isPlaying);
  }, [playbackEngine, isPlaying]);

  // Sleep timer countdown
  useEffect(() => {
    if (!sleepEndsAt) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setSleepTick(now);
      if (now >= sleepEndsAt) {
        audioEngine.pause();
        youtubeBridge.pause();
        setIsPlaying(false);
        setSleepEndsAt(null);
        notify('Sleep timer ended — playback paused.');
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sleepEndsAt, notify]);

  // Fetch synced lyrics automatically whenever currentTrack changes
  useEffect(() => {
    if (!currentTrack || currentTrack.isLiveStream) {
      setSyncedLyrics([]);
      setPlainLyrics('');
      setLyricsInstrumental(false);
      setLyricsLoading(false);
      return;
    }

    let cancelled = false;
    setLyricsLoading(true);
    setSyncedLyrics([]);
    setPlainLyrics('');
    setLyricsInstrumental(false);

    fetchLyrics(currentTrack.artist, currentTrack.title, currentTrack.duration)
      .then((res) => {
        if (cancelled) return;
        if (res) {
          setSyncedLyrics(res.synced);
          setPlainLyrics(res.plain);
          setLyricsInstrumental(res.instrumental);
        }
      })
      .finally(() => {
        if (!cancelled) setLyricsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentTrack?.id]);

  // Silently refine auto-detected region via server geo header
  useEffect(() => {
    if (!state.settings.regionAutoDetect) return;
    let cancelled = false;
    fetch('/api/region')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { region?: string | null; source?: string } | null) => {
        if (cancelled || !data?.region) return;
        if (data.source === 'header' && data.region in REGION_CONFIGS) {
          const next = data.region as RegionCode;
          setState((prev) =>
            prev.settings.regionAutoDetect && prev.settings.region !== next
              ? { ...prev, settings: { ...prev.settings, region: next } }
              : prev
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Load live region-locked Home charts
  const loadHomeCatalog = useCallback(async () => {
    setTrendingLoading(true);
    setTrendingError(null);
    const country = activeRegion.itunesCountry;
    try {
      let combined: Track[] = [];

      if (country) {
        const [chartRes, fallbackRes] = await Promise.allSettled([
          fetchTopCharts(country, 12),
          searchCatalog(activeRegion.trendingQueries[0], 10, country),
        ]);
        const seen = new Set<string>();
        const pushUnique = (items: Track[]) => {
          for (const tr of items) {
            const key = `${tr.artist.toLowerCase()}::${tr.title.toLowerCase()}`;
            if (!seen.has(tr.id) && !seen.has(key)) {
              seen.add(tr.id);
              seen.add(key);
              combined.push(tr);
            }
          }
        };
        if (chartRes.status === 'fulfilled' && chartRes.value.length > 0) {
          pushUnique(chartRes.value);
        }
        if (fallbackRes.status === 'fulfilled' && fallbackRes.value.tracks.length > 0) {
          pushUnique(fallbackRes.value.tracks);
        }
        combined = combined.slice(0, 12);
      } else {
        const [audiusRes, catalogRes] = await Promise.allSettled([
          fetchAudiusTrending(8),
          searchCatalog(activeRegion.trendingQueries[0], 8),
        ]);
        if (catalogRes.status === 'fulfilled') {
          combined.push(...catalogRes.value.tracks.slice(0, 6));
        }
        if (audiusRes.status === 'fulfilled') {
          combined.push(...audiusRes.value.slice(0, 6));
        }
      }

      if (combined.length === 0) {
        setTrendingError(`Could not load top songs for ${activeRegion.name} right now.`);
      } else {
        setTrendingTracks(combined);
        setState((prev) => {
          const nextTracks = { ...prev.tracks };
          for (const tr of combined) {
            if (!nextTracks[tr.id]) nextTracks[tr.id] = tr;
          }
          return { ...prev, tracks: nextTracks };
        });
      }
    } catch {
      setTrendingError('Could not load live catalog picks right now.');
    } finally {
      setTrendingLoading(false);
    }
  }, [activeRegion]);

  useEffect(() => {
    void loadHomeCatalog();
  }, [loadHomeCatalog]);

  const startTrackPlayback = useCallback(
    async (track: Track) => {
      setCurrentTime(0);
      setDuration(track.duration || 0);
      lastPlayedSecRef.current = 0;
      lastDurationRef.current = track.duration || 0;
      setIsBuffering(true);
      ytFailIndexRef.current = 0;

      if (
        track.source === 'local' ||
        track.source === 'audius' ||
        track.isLiveStream ||
        !state.settings.preferFullTracks
      ) {
        youtubeBridge.deactivate();
        setPlaybackEngine('html5');
        setShowVideo(false);
        setVideoCandidates([]);
        setActiveVideoId(null);
        if (!track.audioUrl) {
          setIsBuffering(false);
          notify(`No direct audio URL found for “${track.title}”.`);
          return;
        }
        await audioEngine.loadAndPlay(track.audioUrl, track.audioUrl.startsWith('blob:'));
        return;
      }

      audioEngine.pause();
      if (track.youtubeVideoId) {
        setPlaybackEngine('youtube');
        setActiveVideoId(track.youtubeVideoId);
        await youtubeBridge.loadAndPlay(track.youtubeVideoId);
        return;
      }

      const matches = await matchYouTubeVideos(track.artist, track.title);
      if (matches.length > 0) {
        setVideoCandidates(matches);
        setActiveVideoId(matches[0].videoId);
        setPlaybackEngine('youtube');
        await youtubeBridge.loadAndPlay(matches[0].videoId);
        return;
      }

      setPlaybackEngine('html5');
      setVideoCandidates([]);
      setActiveVideoId(null);
      if (track.audioUrl) {
        notify('Playing catalog preview — full recording match unavailable.');
        await audioEngine.loadAndPlay(track.audioUrl, false);
      } else {
        setIsBuffering(false);
        notify(`Could not find a playable stream for “${track.title}”.`);
      }
    },
    [notify, state.settings.preferFullTracks]
  );

  const recordOutgoingPlayback = useCallback(
    (outgoing: Track | null, reason: 'skip' | 'complete' | 'switch') => {
      if (!outgoing || outgoing.isLiveStream) return;
      const classified = classifyTrack(outgoing);
      const playedSec = Math.max(0, Math.round(lastPlayedSecRef.current));
      const dur = Math.max(0, Math.round(lastDurationRef.current || classified.duration || 180));
      const completionRatio = dur > 0 ? playedSec / dur : 0;
      const isQuickSkip =
        reason === 'skip' && playedSec > 0 && playedSec < 25 && completionRatio < 0.25;
      const isCompleted = reason === 'complete' || completionRatio >= 0.8;
      const seedLanguage = lastSeedLanguageRef.current;

      setState((prev) => {
        if (prev.settings.privateSession || prev.excludedTasteTrackIds.includes(classified.id)) {
          return prev;
        }
        const nextHistory = [...prev.playHistory];
        const idx = nextHistory.findIndex((h) => h.trackId === classified.id);
        if (idx >= 0) {
          nextHistory[idx] = {
            ...nextHistory[idx],
            listenedSeconds: Math.max(nextHistory[idx].listenedSeconds || 0, playedSec),
            duration: dur,
            completed: nextHistory[idx].completed || isCompleted,
            skipped: isQuickSkip ? true : nextHistory[idx].skipped,
          };
        }
        let nextSkips = prev.skipEvents;
        if (isQuickSkip) {
          const skipEv: SkipEvent = {
            trackId: classified.id,
            artist: classified.artist,
            genre: classified.genre || 'Music',
            language: classified.language || 'unknown',
            mood: classified.mood || 'unknown',
            seedLanguage:
              seedLanguage && seedLanguage !== 'unknown' ? seedLanguage : undefined,
            playedSeconds: playedSec,
            duration: dur,
            timestamp: Date.now(),
          };
          nextSkips = [skipEv, ...prev.skipEvents].slice(0, 300);
        }
        return { ...prev, playHistory: nextHistory, skipEvents: nextSkips };
      });

      if (isQuickSkip) {
        sendRecommendationFeedback('skip', classified, {
          playedSeconds: playedSec,
          seedLanguage,
        });
      } else if (isCompleted) {
        sendRecommendationFeedback('complete', classified, {
          playedSeconds: playedSec,
          seedLanguage,
        });
      }
    },
    []
  );

  const playTrackNow = useCallback(
    (track: Track, list?: Track[]) => {
      const classified = classifyTrack(track);
      const outgoing = currentTrack;
      if (outgoing && outgoing.id !== classified.id) {
        recordOutgoingPlayback(outgoing, 'switch');
        const outLang = classifyTrack(outgoing).language;
        if (outLang && outLang !== 'unknown') {
          lastSeedLanguageRef.current = outLang;
        }
      } else if (classified.language && classified.language !== 'unknown') {
        lastSeedLanguageRef.current = classified.language;
      }

      const wasRepeat = (state.playCounts[classified.id] || 0) >= 1;
      sendRecommendationFeedback(wasRepeat ? 'repeat' : 'play', classified, {
        seedLanguage: lastSeedLanguageRef.current,
      });

      setState((prev) => {
        const nextTracks = { ...prev.tracks, [classified.id]: classified };
        let queueTrackIds: string[];
        let newIndex: number;

        if (list && list.length > 0) {
          for (const item of list) {
            const c = classifyTrack(item);
            nextTracks[c.id] = c;
          }
          queueTrackIds = list.map((tItem) => tItem.id);
          newIndex = queueTrackIds.indexOf(classified.id);
          if (newIndex < 0) {
            queueTrackIds = [classified.id, ...queueTrackIds];
            newIndex = 0;
          }
        } else {
          const currentQ =
            prev.queues.find((q) => q.id === prev.activeQueueId) || prev.queues[0];
          const existingIdx = currentQ.trackIds.indexOf(classified.id);
          if (existingIdx >= 0) {
            queueTrackIds = currentQ.trackIds;
            newIndex = existingIdx;
          } else {
            queueTrackIds = [...currentQ.trackIds, classified.id];
            newIndex = queueTrackIds.length - 1;
          }
        }

        const nextQueues = prev.queues.map((q) =>
          q.id === prev.activeQueueId
            ? { ...q, trackIds: queueTrackIds, currentIndex: newIndex }
            : q
        );

        const nextCounts = {
          ...prev.playCounts,
          [classified.id]: (prev.playCounts[classified.id] || 0) + 1,
        };

        const skipHistory =
          prev.settings.privateSession || prev.excludedTasteTrackIds.includes(classified.id);

        const nextHistory = skipHistory
          ? prev.playHistory
          : [
              {
                trackId: classified.id,
                title: classified.title,
                artist: classified.artist,
                genre: classified.genre || 'Music',
                subgenre: classified.subgenre,
                language: classified.language,
                mood: classified.mood,
                bpm: classified.bpm,
                keyCamelot: classified.keyCamelot,
                listenedSeconds: 0,
                duration: classified.duration || 180,
                completed: false,
                skipped: false,
                timestamp: Date.now(),
              },
              ...prev.playHistory,
            ].slice(0, 500);

        return {
          ...prev,
          tracks: nextTracks,
          queues: nextQueues,
          playCounts: nextCounts,
          playHistory: nextHistory,
        };
      });

      void startTrackPlayback(classified);
    },
    [currentTrack, state.playCounts, recordOutgoingPlayback, startTrackPlayback]
  );

  const shufflePlay = useCallback(
    (tracks: Track[]) => {
      if (tracks.length === 0) return;
      const copy = [...tracks];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      setState((prev) => ({
        ...prev,
        queues: prev.queues.map((q) =>
          q.id === prev.activeQueueId ? { ...q, shuffle: true } : q
        ),
      }));
      playTrackNow(copy[0], copy);
    },
    [playTrackNow]
  );

  const handleStepQueue = useCallback(
    (dir: 1 | -1, manualSkip = true) => {
      const len = activeQueue.trackIds.length;
      if (len === 0) return;

      const outgoing = currentTrack;
      if (outgoing && dir === 1) {
        recordOutgoingPlayback(outgoing, manualSkip ? 'skip' : 'complete');
        const outLang = classifyTrack(outgoing).language;
        if (outLang && outLang !== 'unknown') {
          lastSeedLanguageRef.current = outLang;
        }
      }

      let nextIdx = activeQueue.currentIndex + dir;
      if (activeQueue.shuffle && len > 1 && dir === 1) {
        nextIdx = Math.floor(Math.random() * len);
        if (nextIdx === activeQueue.currentIndex) nextIdx = (nextIdx + 1) % len;
      } else if (nextIdx >= len) {
        if (activeQueue.repeat === 'all') {
          nextIdx = 0;
        } else if (state.settings.autoplay && outgoing && !autoplayFetchingRef.current) {
          autoplayFetchingRef.current = true;
          const seed = classifyTrack(outgoing);
          void (async () => {
            try {
              const out = await fetchRecommendations({
                mode: 'autoplay',
                seedTrack: seed,
                candidates: Object.values(state.tracks),
                region: state.settings.region,
                history: state.playHistory,
                skipEvents: state.skipEvents,
                likedIds: state.likedIds,
                playlistTrackIds: state.playlistAddedIds,
                followedArtists: state.followedArtists.map((a) => a.name),
                hiddenTrackIds: state.hiddenTrackIds,
                excludedTasteTrackIds: state.excludedTasteTrackIds,
                playCounts: state.playCounts,
                onboarding: state.onboardingPreferences,
                limit: 6,
              });
              const picks = out.items
                .map((it) => it.track)
                .filter((tr) => tr.id !== seed.id);
              if (picks.length > 0) {
                const top = picks[0];
                setState((prev) => {
                  const nextTracks = { ...prev.tracks };
                  for (const p of picks) nextTracks[p.id] = p;
                  const currentQ =
                    prev.queues.find((q) => q.id === prev.activeQueueId) || prev.queues[0];
                  const existing = new Set(currentQ.trackIds);
                  const toAdd = picks.map((p) => p.id).filter((id) => !existing.has(id));
                  const updatedIds = [...currentQ.trackIds, ...toAdd];
                  const targetIdx = updatedIds.indexOf(top.id);
                  return {
                    ...prev,
                    tracks: nextTracks,
                    queues: prev.queues.map((q) =>
                      q.id === prev.activeQueueId
                        ? { ...q, trackIds: updatedIds, currentIndex: targetIdx >= 0 ? targetIdx : updatedIds.length - 1 }
                        : q
                    ),
                    playCounts: {
                      ...prev.playCounts,
                      [top.id]: (prev.playCounts[top.id] || 0) + 1,
                    },
                  };
                });
                notify(`Autoplay: ${top.title} · ${out.items[0].reason}`);
                void startTrackPlayback(top);
              }
            } finally {
              autoplayFetchingRef.current = false;
            }
          })();
          return;
        } else {
          return;
        }
      } else if (nextIdx < 0) {
        nextIdx = len - 1;
      }

      const rawNext = state.tracks[activeQueue.trackIds[nextIdx]];
      if (!rawNext) return;
      const nextTrack = classifyTrack(rawNext);

      setState((prev) => {
        const skipHistory =
          prev.settings.privateSession || prev.excludedTasteTrackIds.includes(nextTrack.id);
        return {
          ...prev,
          tracks: { ...prev.tracks, [nextTrack.id]: nextTrack },
          queues: prev.queues.map((q) =>
            q.id === prev.activeQueueId ? { ...q, currentIndex: nextIdx } : q
          ),
          playCounts: {
            ...prev.playCounts,
            [nextTrack.id]: (prev.playCounts[nextTrack.id] || 0) + 1,
          },
          playHistory: skipHistory
            ? prev.playHistory
            : [
                {
                  trackId: nextTrack.id,
                  title: nextTrack.title,
                  artist: nextTrack.artist,
                  genre: nextTrack.genre || 'Music',
                  subgenre: nextTrack.subgenre,
                  language: nextTrack.language,
                  mood: nextTrack.mood,
                  bpm: nextTrack.bpm,
                  keyCamelot: nextTrack.keyCamelot,
                  listenedSeconds: 0,
                  duration: nextTrack.duration || 180,
                  completed: false,
                  skipped: false,
                  timestamp: Date.now(),
                },
                ...prev.playHistory,
              ].slice(0, 500),
        };
      });

      void startTrackPlayback(nextTrack);
    },
    [
      activeQueue,
      currentTrack,
      recordOutgoingPlayback,
      state.tracks,
      state.settings.autoplay,
      state.settings.region,
      state.playHistory,
      state.skipEvents,
      state.likedIds,
      state.playlistAddedIds,
      state.followedArtists,
      state.hiddenTrackIds,
      state.excludedTasteTrackIds,
      state.playCounts,
      state.onboardingPreferences,
      notify,
      startTrackPlayback,
    ]
  );

  // Wire HTML5 audio callbacks
  useEffect(() => {
    audioEngine.setCallbacks({
      onTimeUpdate: (time, dur) => {
        if (playbackEngine !== 'html5') return;
        lastPlayedSecRef.current = time;
        if (dur > 0) lastDurationRef.current = dur;
        setCurrentTime(time);
        setDuration(dur);
      },
      onPlayStateChange: (playing) => {
        if (playbackEngine !== 'html5') return;
        setIsPlaying(playing);
      },
      onBuffering: (buf) => {
        if (playbackEngine !== 'html5') return;
        setIsBuffering(buf);
      },
      onError: (msg) => {
        if (playbackEngine !== 'html5') return;
        notify(msg);
      },
      onEnded: () => {
        if (playbackEngine !== 'html5') return;
        if (sleepEndOfTrack) {
          setSleepEndOfTrack(false);
          setIsPlaying(false);
          notify('Sleep timer paused at end of track.');
          return;
        }
        if (activeQueue.repeat === 'one' && currentTrack?.audioUrl) {
          void audioEngine.loadAndPlay(
            currentTrack.audioUrl,
            currentTrack.audioUrl.startsWith('blob:')
          );
        } else {
          handleStepQueue(1, false);
        }
      },
    });
  }, [playbackEngine, sleepEndOfTrack, activeQueue.repeat, currentTrack, handleStepQueue, notify]);

  // Wire YouTube full-track callbacks
  useEffect(() => {
    youtubeBridge.setCallbacks({
      onTimeUpdate: (time, dur) => {
        if (playbackEngine !== 'youtube') return;
        lastPlayedSecRef.current = time;
        if (dur > 0) lastDurationRef.current = dur;
        setCurrentTime(time);
        if (dur > 0) setDuration(dur);
      },
      onStateChange: (st) => {
        if (playbackEngine !== 'youtube') return;
        if (st === 'playing') {
          setIsPlaying(true);
          setIsBuffering(false);
        } else if (st === 'paused') {
          setIsPlaying(false);
          setIsBuffering(false);
        } else if (st === 'buffering') {
          setIsBuffering(true);
        } else if (st === 'ended') {
          setIsPlaying(false);
          if (sleepEndOfTrack) {
            setSleepEndOfTrack(false);
            notify('Sleep timer paused at end of track.');
            return;
          }
          if (activeQueue.repeat === 'one' && activeVideoId) {
            void youtubeBridge.loadAndPlay(activeVideoId);
          } else {
            handleStepQueue(1, false);
          }
        }
      },
      onError: () => {
        if (playbackEngine !== 'youtube') return;
        const nextIdx = ytFailIndexRef.current + 1;
        if (nextIdx < videoCandidates.length) {
          ytFailIndexRef.current = nextIdx;
          const alt = videoCandidates[nextIdx];
          setActiveVideoId(alt.videoId);
          void youtubeBridge.loadAndPlay(alt.videoId);
          notify('Trying alternate full recording match…');
        } else if (currentTrack?.audioUrl) {
          youtubeBridge.deactivate();
          setPlaybackEngine('html5');
          setShowVideo(false);
          void audioEngine.loadAndPlay(currentTrack.audioUrl, false);
          notify('Switched to direct preview audio (embed blocked by uploader).');
        } else {
          setIsBuffering(false);
          notify('This video cannot be embedded. Try another track.');
        }
      },
    });
  }, [
    playbackEngine,
    sleepEndOfTrack,
    videoCandidates,
    activeQueue.repeat,
    activeVideoId,
    currentTrack,
    handleStepQueue,
    notify,
  ]);

  const handleTogglePlay = useCallback(() => {
    if (!currentTrack) return;
    if (playbackEngine === 'youtube') {
      if (isPlaying) youtubeBridge.pause();
      else youtubeBridge.play();
    } else {
      if (isPlaying) audioEngine.pause();
      else void audioEngine.play();
    }
  }, [currentTrack, playbackEngine, isPlaying]);

  const handleSeek = useCallback(
    (sec: number) => {
      setCurrentTime(sec);
      if (playbackEngine === 'youtube') youtubeBridge.seek(sec);
      else audioEngine.seek(sec);
    },
    [playbackEngine]
  );

  // Mutations (identity, creator credit, and region are strictly locked)
  const updateSettings = (patch: Partial<AppSettings>) => {
    const safePatch: Partial<AppSettings> = { ...patch };
    delete safePatch.branding;
    delete safePatch.accountHandle;
    delete safePatch.accountEmail;
    delete safePatch.region;
    delete safePatch.regionAutoDetect;
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...safePatch } }));
  };

  const toggleLike = (track: Track) => {
    const classified = classifyTrack(track);
    const exists = state.likedIds.includes(classified.id);
    sendRecommendationFeedback(exists ? 'unlike' : 'like', classified);
    setState((prev) => ({
      ...prev,
      tracks: { ...prev.tracks, [classified.id]: classified },
      likedIds: exists
        ? prev.likedIds.filter((id) => id !== classified.id)
        : [classified.id, ...prev.likedIds],
    }));
  };

  const addToQueue = (track: Track) => {
    const classified = classifyTrack(track);
    setState((prev) => ({
      ...prev,
      tracks: { ...prev.tracks, [classified.id]: classified },
      queues: prev.queues.map((q) =>
        q.id === prev.activeQueueId ? { ...q, trackIds: [...q.trackIds, classified.id] } : q
      ),
    }));
    notify(`Added “${classified.title}” to queue.`);
  };

  const addToPlaylist = (playlistId: string, track: Track) => {
    const classified = classifyTrack(track);
    sendRecommendationFeedback('playlist_add', classified);
    setState((prev) => ({
      ...prev,
      tracks: { ...prev.tracks, [classified.id]: classified },
      playlistAddedIds: prev.playlistAddedIds.includes(classified.id)
        ? prev.playlistAddedIds
        : [classified.id, ...prev.playlistAddedIds].slice(0, 300),
      playlists: prev.playlists.map((p) =>
        p.id === playlistId && !p.trackIds.includes(classified.id)
          ? {
              ...p,
              trackIds: [...p.trackIds, classified.id],
              coverUrl: p.coverUrl || classified.artworkUrl,
              updatedAt: Date.now(),
            }
          : p
      ),
    }));
    notify(`Added “${classified.title}” to playlist.`);
  };

  const handleSaveOnboarding = (prefs: OnboardingPreferences) => {
    setState((prev) => ({
      ...prev,
      onboardingPreferences: { ...prefs, completed: true },
    }));
    notify('Saved your music taste preferences.');
  };

  const handleCreatePlaylistConfirm = () => {
    const name = newPlaylistName.trim();
    if (!name) return;
    const pl: Playlist = {
      id: `pl-${Date.now()}`,
      name,
      description: '',
      trackIds: [],
      collaborative: newPlaylistCollab,
      isPublic: state.settings.publicPlaylistsByDefault,
      creator: state.settings.branding.creatorName || 'alokkumar02012@gmail.com',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setState((prev) => ({ ...prev, playlists: [pl, ...prev.playlists] }));
    setNewPlaylistName('');
    setNewPlaylistCollab(false);
    setNewPlaylistModalOpen(false);
    setSelectedPlaylistId(pl.id);
    setActiveView('library');
    notify(`Created playlist “${pl.name}”.`);
  };

  const handleCreateFolderConfirm = () => {
    const name = newFolderName.trim();
    if (!name) return;
    const folder: PlaylistFolder = {
      id: `fld-${Date.now()}`,
      name,
      createdAt: Date.now(),
    };
    setState((prev) => ({ ...prev, folders: [...prev.folders, folder] }));
    setNewFolderName('');
    setNewFolderModalOpen(false);
    notify(`Created folder “${folder.name}”.`);
  };

  const handleSaveGeneratedPlaylist = (name: string, description: string, tracks: Track[]) => {
    if (tracks.length === 0) return;
    const pl: Playlist = {
      id: `pl-${Date.now()}`,
      name,
      description,
      coverUrl: tracks[0].artworkUrl,
      trackIds: tracks.map((tr) => tr.id),
      isPublic: state.settings.publicPlaylistsByDefault,
      creator: state.settings.branding.creatorName || 'alokkumar02012@gmail.com',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setState((prev) => {
      const nextTracks = { ...prev.tracks };
      for (const tr of tracks) nextTracks[tr.id] = tr;
      return { ...prev, tracks: nextTracks, playlists: [pl, ...prev.playlists] };
    });
    setSelectedPlaylistId(pl.id);
    setActiveView('library');
    notify(`Saved playlist “${pl.name}”.`);
  };

  const toggleDownload = (track: Track) => {
    setState((prev) => {
      const exists = prev.downloadedIds.includes(track.id);
      notify(
        exists
          ? `Removed “${track.title}” from Downloads.`
          : `Saved “${track.title}” to Downloads.`
      );
      return {
        ...prev,
        tracks: { ...prev.tracks, [track.id]: track },
        downloadedIds: exists
          ? prev.downloadedIds.filter((id) => id !== track.id)
          : [track.id, ...prev.downloadedIds],
      };
    });
  };

  const downloadAll = (tracks: Track[]) => {
    if (tracks.length === 0) return;
    setState((prev) => {
      const nextTracks = { ...prev.tracks };
      const nextIds = new Set(prev.downloadedIds);
      for (const tr of tracks) {
        nextTracks[tr.id] = tr;
        nextIds.add(tr.id);
      }
      return { ...prev, tracks: nextTracks, downloadedIds: Array.from(nextIds) };
    });
    notify(`Saved ${tracks.length} songs to Downloads.`);
  };

  const toggleSaveAlbum = (album: AlbumSummary) => {
    setState((prev) => {
      const exists = prev.savedAlbums.some((a) => a.id === album.id);
      notify(exists ? `Removed album “${album.title}”.` : `Saved album “${album.title}”.`);
      return {
        ...prev,
        savedAlbums: exists
          ? prev.savedAlbums.filter((a) => a.id !== album.id)
          : [{ ...album, savedAt: Date.now() }, ...prev.savedAlbums],
      };
    });
  };

  const toggleSavePodcast = (item: AlbumSummary) => {
    setState((prev) => {
      const exists = prev.savedPodcasts.some((a) => a.id === item.id);
      notify(exists ? `Unfollowed “${item.title}”.` : `Following podcast “${item.title}”.`);
      return {
        ...prev,
        savedPodcasts: exists
          ? prev.savedPodcasts.filter((a) => a.id !== item.id)
          : [{ ...item, savedAt: Date.now() }, ...prev.savedPodcasts],
      };
    });
  };

  const toggleSaveAudiobook = (item: AlbumSummary) => {
    setState((prev) => {
      const exists = prev.savedAudiobooks.some((a) => a.id === item.id);
      notify(
        exists ? `Removed audiobook “${item.title}”.` : `Saved audiobook “${item.title}”.`
      );
      return {
        ...prev,
        savedAudiobooks: exists
          ? prev.savedAudiobooks.filter((a) => a.id !== item.id)
          : [{ ...item, savedAt: Date.now() }, ...prev.savedAudiobooks],
      };
    });
  };

  const toggleFollowArtist = (artist: ArtistSummary) => {
    setState((prev) => {
      const exists = prev.followedArtists.some((a) => a.id === artist.id);
      notify(exists ? `Unfollowed ${artist.name}.` : `Following ${artist.name}.`);
      return {
        ...prev,
        followedArtists: exists
          ? prev.followedArtists.filter((a) => a.id !== artist.id)
          : [{ ...artist, followedAt: Date.now() }, ...prev.followedArtists],
      };
    });
  };

  const openArtist = (artist: ArtistSummary) => {
    setActiveArtist(artist);
    setPrevView(activeView);
    setActiveView('artist');
  };

  const openArtistByName = (name: string) => {
    const existing = state.followedArtists.find(
      (a) => a.name.toLowerCase() === name.toLowerCase()
    );
    openArtist(
      existing || {
        id: `ar-${name.toLowerCase().replace(/\s+/g, '-')}`,
        name,
        followedAt: 0,
      }
    );
  };

  const openAlbum = (album: AlbumSummary) => {
    setActiveAlbum(album);
    setPrevView(activeView);
    setActiveView('album');
  };

  const addRecentSearch = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      recentSearches: [
        clean,
        ...prev.recentSearches.filter((x) => x.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 12),
    }));
  };

  const handleSetSleepTimer = (value: number | 'track' | 'off') => {
    if (value === 'off') {
      setSleepEndsAt(null);
      setSleepEndOfTrack(false);
      notify('Sleep timer turned off.');
    } else if (value === 'track') {
      setSleepEndsAt(null);
      setSleepEndOfTrack(true);
      notify('Playback will pause after this track.');
    } else {
      setSleepEndOfTrack(false);
      setSleepTick(Date.now());
      setSleepEndsAt(Date.now() + value * 60 * 1000);
      notify(`Sleep timer set for ${value} minutes.`);
    }
  };

  const handlePlayMix = async (mixTitle: string, query: string) => {
    notify(`Loading ${mixTitle}…`);
    try {
      const res = await searchCatalog(query, 16, activeRegion.itunesCountry);
      const filtered = res.tracks.filter((tr) => !hiddenSet.has(tr.id));
      if (filtered.length > 0) {
        playTrackNow(filtered[0], filtered);
        notify(`Playing ${mixTitle}`);
      } else {
        setSearchSeedQuery(query);
        setActiveView('search');
      }
    } catch {
      notify(`Could not load ${mixTitle} right now.`);
    }
  };

  const handleStartArtistRadio = async (artistName: string, seedTracks: Track[]) => {
    if (seedTracks.length > 0) {
      shufflePlay(seedTracks);
      notify(`Playing ${artistName} Radio`);
      return;
    }
    await handlePlayMix(`${artistName} Radio`, artistName);
  };

  const handleStartSongRadio = async (track: Track) => {
    const seed = classifyTrack(track);
    notify(`Building ${seed.title} Radio…`);
    try {
      const scopedQuery = buildLanguageScopedSearchQuery(seed);
      const res = await searchCatalog(scopedQuery, 20, activeRegion.itunesCountry);
      const candidatePool = [...res.tracks, ...Object.values(state.tracks)];
      const rec = await fetchRecommendations({
        mode: 'similar',
        seedTrack: seed,
        candidates: candidatePool,
        region: state.settings.region,
        history: state.playHistory,
        skipEvents: state.skipEvents,
        likedIds: state.likedIds,
        playlistTrackIds: state.playlistAddedIds,
        followedArtists: state.followedArtists.map((a) => a.name),
        hiddenTrackIds: state.hiddenTrackIds,
        excludedTasteTrackIds: state.excludedTasteTrackIds,
        playCounts: state.playCounts,
        onboarding: state.onboardingPreferences,
        limit: 18,
      });
      const radioTracks = [
        seed,
        ...rec.items.map((it) => it.track).filter((tr) => tr.id !== seed.id),
      ];
      playTrackNow(seed, radioTracks);
      const langLabel =
        seed.language && seed.language !== 'unknown'
          ? ` (${seed.language.charAt(0).toUpperCase()}${seed.language.slice(1)})`
          : '';
      notify(`Playing ${seed.title} Radio${langLabel}`);
    } catch {
      notify('Could not start Song Radio right now.');
    }
  };

  const handleHideSong = (track: Track) => {
    const classified = classifyTrack(track);
    const exists = state.hiddenTrackIds.includes(classified.id);
    if (!exists) sendRecommendationFeedback('hide', classified);
    setState((prev) => {
      notify(
        exists
          ? `Unhid “${classified.title}”.`
          : `Hidden “${classified.title}” from recommendations.`
      );
      return {
        ...prev,
        hiddenTrackIds: exists
          ? prev.hiddenTrackIds.filter((id) => id !== classified.id)
          : [...prev.hiddenTrackIds, classified.id],
      };
    });
  };

  const handleExcludeFromTaste = (track: Track) => {
    setState((prev) => {
      const exists = prev.excludedTasteTrackIds.includes(track.id);
      notify(
        exists
          ? `Included “${track.title}” in your taste profile.`
          : `Excluded “${track.title}” from your taste profile.`
      );
      return {
        ...prev,
        excludedTasteTrackIds: exists
          ? prev.excludedTasteTrackIds.filter((id) => id !== track.id)
          : [...prev.excludedTasteTrackIds, track.id],
      };
    });
  };

  const handleShareText = async (text: string, label = 'Copied to clipboard.') => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Alok', text });
        return;
      }
    } catch {
      // fall back to clipboard
    }
    try {
      await navigator.clipboard.writeText(text);
      notify(label);
    } catch {
      notify(text);
    }
  };

  const handleLocalFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imported: Track[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('audio/')) continue;
      const url = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      imported.push({
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: cleanName,
        artist: 'Local File',
        album: 'Device Audio',
        audioUrl: url,
        isFullTrack: true,
        duration: 0,
        bpm: 120,
        keyCamelot: '8A',
        keyStandard: 'A min',
        energy: 60,
        source: 'local',
        addedAt: Date.now(),
      });
    }
    if (imported.length === 0) {
      notify('No supported audio files selected.');
      return;
    }
    setState((prev) => {
      const nextTracks = { ...prev.tracks };
      for (const tr of imported) nextTracks[tr.id] = tr;
      return { ...prev, tracks: nextTracks };
    });
    playTrackNow(imported[0], imported);
    notify(`Imported ${imported.length} local audio file(s).`);
  };

  const recentTracks = useMemo(() => {
    const seen = new Set<string>();
    const list: Track[] = [];
    for (const ev of state.playHistory) {
      if (seen.has(ev.trackId)) continue;
      seen.add(ev.trackId);
      const tr = state.tracks[ev.trackId];
      if (tr) list.push(tr);
      if (list.length >= 10) break;
    }
    return list;
  }, [state.playHistory, state.tracks]);

  const visibleTrending = useMemo(
    () =>
      trendingTracks.filter(
        (tr) => !hiddenSet.has(tr.id) && (state.settings.explicitContent || !tr.explicit)
      ),
    [trendingTracks, hiddenSet, state.settings.explicitContent]
  );

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] p-2 sm:p-3 gap-2 sm:gap-3 safe-top">
      {/* Hidden Local Audio File Input */}
      <input
        ref={localFileInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleLocalFileUpload(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Liquid Glass Ambient Backdrop */}
      <div className="liquid-backdrop" aria-hidden="true" />

      {/* Main Floating Layout */}
      <div className="relative z-10 flex min-h-0 flex-1 gap-3 overflow-hidden">
        <Sidebar
          activeView={activeView}
          onSelectView={navigateTo}
          branding={state.settings.branding}
          t={t}
          playlists={state.playlists}
          likedCount={state.likedIds.length}
          selectedPlaylistId={selectedPlaylistId}
          onOpenPlaylist={(id) => {
            setSelectedPlaylistId(id);
            setActiveView('library');
          }}
          onOpenLiked={() => {
            setSelectedPlaylistId('__liked__');
            setActiveView('library');
          }}
          onCreatePlaylist={() => {
            setNewPlaylistCollab(false);
            setNewPlaylistModalOpen(true);
          }}
          onImportLocalAudio={() => localFileInputRef.current?.click()}
        />

        <main className="glass-panel flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl">
          <div className="flex-1 overflow-y-auto px-4 pt-5 sm:px-7">
            <div className="mx-auto max-w-6xl">
              {activeView === 'home' && (
                <HomeView
                  region={activeRegion}
                  branding={state.settings.branding}
                  avatarColor={state.settings.avatarColor}
                  trendingTracks={visibleTrending}
                  trendingLoading={trendingLoading}
                  trendingError={trendingError}
                  recentTracks={recentTracks}
                  playCounts={state.playCounts}
                  playlists={state.playlists}
                  likedCount={state.likedIds.length}
                  likedSet={likedSet}
                  savedAlbums={state.savedAlbums}
                  savedAlbumIds={savedAlbumIds}
                  savedPodcastIds={savedPodcastIds}
                  savedAudiobookIds={savedAudiobookIds}
                  followedArtists={state.followedArtists}
                  followedArtistIds={followedArtistIds}
                  currentTrackId={currentTrack?.id || null}
                  isPlaying={isPlaying}
                  sleepLabel={sleepLabel}
                  notificationsEnabled={state.settings.notificationsEnabled}
                  onRetryTrending={() => void loadHomeCatalog()}
                  onPlayTrack={playTrackNow}
                  onToggleLike={toggleLike}
                  onToggleSaveAlbum={toggleSaveAlbum}
                  onToggleSavePodcast={toggleSavePodcast}
                  onToggleSaveAudiobook={toggleSaveAudiobook}
                  onToggleFollowArtist={toggleFollowArtist}
                  onAddToQueue={addToQueue}
                  onAddToPlaylist={addToPlaylist}
                  onOpenArtist={openArtist}
                  onOpenAlbum={openAlbum}
                  onOpenPlaylist={(id) => {
                    setSelectedPlaylistId(id);
                    setActiveView('library');
                  }}
                  onOpenLiked={() => {
                    setSelectedPlaylistId('__liked__');
                    setActiveView('library');
                  }}
                  onPlayMix={(title, q) => void handlePlayMix(title, q)}
                  onGoProfile={() => navigateTo('profile')}
                  onGoSettings={() => navigateTo('settings')}
                  onGoNotifications={() => navigateTo('notifications')}
                  onGoAi={(tab) => {
                    setAiTab(tab);
                    navigateTo('ai');
                  }}
                  onGoSocial={(tab) => {
                    setSocialTab(tab);
                    navigateTo('social');
                  }}
                  onGoWrapped={() => navigateTo('wrapped')}
                  tracksMap={state.tracks}
                  playHistory={state.playHistory}
                  skipEvents={state.skipEvents}
                  likedIds={state.likedIds}
                  playlistAddedIds={state.playlistAddedIds}
                  hiddenTrackIds={state.hiddenTrackIds}
                  excludedTasteTrackIds={state.excludedTasteTrackIds}
                  onboardingPreferences={state.onboardingPreferences}
                  onSaveOnboarding={handleSaveOnboarding}
                />
              )}

              {activeView === 'search' && (
                <SearchView
                  region={activeRegion}
                  initialQuery={searchSeedQuery}
                  playlists={state.playlists}
                  likedSet={likedSet}
                  savedAlbumIds={savedAlbumIds}
                  savedPodcastIds={savedPodcastIds}
                  followedArtistIds={followedArtistIds}
                  recentSearches={state.recentSearches}
                  currentTrackId={currentTrack?.id || null}
                  isPlaying={isPlaying}
                  onPlayTrack={playTrackNow}
                  onToggleLike={toggleLike}
                  onAddToQueue={addToQueue}
                  onAddToPlaylist={addToPlaylist}
                  onToggleSaveAlbum={toggleSaveAlbum}
                  onToggleSavePodcast={toggleSavePodcast}
                  onToggleFollowArtist={toggleFollowArtist}
                  onOpenArtist={openArtist}
                  onOpenAlbum={openAlbum}
                  onAddRecentSearch={addRecentSearch}
                  onRemoveRecentSearch={(q) =>
                    setState((prev) => ({
                      ...prev,
                      recentSearches: prev.recentSearches.filter((x) => x !== q),
                    }))
                  }
                  onClearRecentSearches={() =>
                    setState((prev) => ({ ...prev, recentSearches: [] }))
                  }
                  onOpenPlaylist={(id) => {
                    setSelectedPlaylistId(id);
                    setActiveView('library');
                  }}
                  onOpenProfile={() => navigateTo('profile')}
                />
              )}

              {activeView === 'library' && (
                <LibraryView
                  tracksMap={state.tracks}
                  playlists={state.playlists}
                  folders={state.folders}
                  likedIds={state.likedIds}
                  downloadedIds={state.downloadedIds}
                  savedAlbums={state.savedAlbums}
                  savedPodcasts={state.savedPodcasts}
                  savedAudiobooks={state.savedAudiobooks}
                  followedArtists={state.followedArtists}
                  creatorLabel={state.settings.branding.creatorName || 'alokkumar02012@gmail.com'}
                  selectedPlaylistId={selectedPlaylistId}
                  currentTrackId={currentTrack?.id || null}
                  isPlaying={isPlaying}
                  onSelectPlaylist={setSelectedPlaylistId}
                  onCreatePlaylist={(collab) => {
                    setNewPlaylistCollab(Boolean(collab));
                    setNewPlaylistModalOpen(true);
                  }}
                  onCreateFolder={() => setNewFolderModalOpen(true)}
                  onDeleteFolder={(folderId) => {
                    setState((prev) => ({
                      ...prev,
                      folders: prev.folders.filter((f) => f.id !== folderId),
                      playlists: prev.playlists.map((p) =>
                        p.folderId === folderId ? { ...p, folderId: undefined } : p
                      ),
                    }));
                    notify('Folder removed.');
                  }}
                  onMovePlaylistToFolder={(playlistId, folderId) => {
                    setState((prev) => ({
                      ...prev,
                      playlists: prev.playlists.map((p) =>
                        p.id === playlistId ? { ...p, folderId, updatedAt: Date.now() } : p
                      ),
                    }));
                    notify('Moved playlist.');
                  }}
                  onUpdatePlaylist={(id, patch) => {
                    setState((prev) => ({
                      ...prev,
                      playlists: prev.playlists.map((p) =>
                        p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p
                      ),
                    }));
                    notify('Playlist updated.');
                  }}
                  onDeletePlaylist={(id) => {
                    setState((prev) => ({
                      ...prev,
                      playlists: prev.playlists.filter((p) => p.id !== id),
                    }));
                    setSelectedPlaylistId(null);
                    notify('Playlist deleted.');
                  }}
                  onUpdatePlaylistOrder={(playlistId, newTrackIds) => {
                    setState((prev) => ({
                      ...prev,
                      playlists: prev.playlists.map((p) =>
                        p.id === playlistId
                          ? { ...p, trackIds: newTrackIds, updatedAt: Date.now() }
                          : p
                      ),
                    }));
                  }}
                  onRemoveFromPlaylist={(playlistId, trackId) => {
                    setState((prev) => ({
                      ...prev,
                      playlists: prev.playlists.map((p) =>
                        p.id === playlistId
                          ? {
                              ...p,
                              trackIds: p.trackIds.filter((id) => id !== trackId),
                              updatedAt: Date.now(),
                            }
                          : p
                      ),
                    }));
                  }}
                  onToggleMixMode={(playlistId) => {
                    setState((prev) => ({
                      ...prev,
                      playlists: prev.playlists.map((p) =>
                        p.id === playlistId ? { ...p, mixMode: !p.mixMode } : p
                      ),
                    }));
                    notify('Toggled Playlist Mix transitions.');
                  }}
                  onSharePlaylist={(pl) =>
                    void handleShareText(
                      `${pl.name} (${pl.trackIds.length} songs) on Alok`,
                      'Playlist link copied.'
                    )
                  }
                  onPlayTrack={playTrackNow}
                  onShufflePlay={shufflePlay}
                  onToggleLike={toggleLike}
                  onDownloadAll={downloadAll}
                  onAddToQueue={addToQueue}
                  onAddToPlaylist={addToPlaylist}
                  onOpenArtist={openArtist}
                  onOpenAlbum={openAlbum}
                  onGoSocial={(tab) => {
                    setSocialTab(tab);
                    navigateTo('social');
                  }}
                  onGoSearch={() => navigateTo('search')}
                />
              )}

              {activeView === 'artist' && activeArtist && (
                <ArtistView
                  artist={activeArtist}
                  region={activeRegion}
                  isFollowed={followedArtistIds.has(activeArtist.id)}
                  playlists={state.playlists}
                  likedSet={likedSet}
                  currentTrackId={currentTrack?.id || null}
                  isPlaying={isPlaying}
                  onBack={() => setActiveView(prevView === 'artist' ? 'home' : prevView)}
                  onToggleFollow={toggleFollowArtist}
                  onPlayTrack={playTrackNow}
                  onShufflePlay={shufflePlay}
                  onToggleLike={toggleLike}
                  onAddToQueue={addToQueue}
                  onAddToPlaylist={addToPlaylist}
                  onOpenAlbum={openAlbum}
                  onStartArtistRadio={(name, trs) => void handleStartArtistRadio(name, trs)}
                  onShare={(text) => void handleShareText(text, 'Artist link copied.')}
                />
              )}

              {activeView === 'album' && activeAlbum && (
                <AlbumView
                  album={activeAlbum}
                  region={activeRegion}
                  isSaved={savedAlbumIds.has(activeAlbum.id)}
                  playlists={state.playlists}
                  likedSet={likedSet}
                  currentTrackId={currentTrack?.id || null}
                  isPlaying={isPlaying}
                  onBack={() => setActiveView(prevView === 'album' ? 'home' : prevView)}
                  onToggleSave={toggleSaveAlbum}
                  onPlayTrack={playTrackNow}
                  onShufflePlay={shufflePlay}
                  onDownloadAll={downloadAll}
                  onToggleLike={toggleLike}
                  onAddToQueue={addToQueue}
                  onAddToPlaylist={addToPlaylist}
                  onOpenArtistByName={openArtistByName}
                  onShare={(text) => void handleShareText(text, 'Album link copied.')}
                />
              )}

              {activeView === 'profile' && (
                <ProfileView
                  branding={state.settings.branding}
                  profileBio={state.settings.profileBio}
                  avatarColor={state.settings.avatarColor}
                  followedArtists={state.followedArtists}
                  playlists={state.playlists}
                  playHistory={state.playHistory}
                  showRecentArtists={state.settings.showRecentArtists}
                  onSaveProfile={(bio, color) => {
                    updateSettings({ profileBio: bio, avatarColor: color });
                    notify('Profile updated.');
                  }}
                  onUnfollowArtist={toggleFollowArtist}
                  onExploreArtist={openArtistByName}
                  onOpenPlaylist={(id) => {
                    setSelectedPlaylistId(id);
                    setActiveView('library');
                  }}
                  onShareProfile={() =>
                    void handleShareText(
                      `Check out Alok (@alok) — ${state.settings.branding.creatorName}`,
                      'Profile shared.'
                    )
                  }
                  onCopyProfileLink={() =>
                    void handleShareText(
                      `${window.location.origin}/@alok`,
                      'Profile link copied.'
                    )
                  }
                  onGoPrivacySettings={() => navigateTo('settings')}
                />
              )}

              {activeView === 'settings' && (
                <SettingsView
                  t={t}
                  settings={state.settings}
                  storageBytes={storageBytes}
                  downloadsCount={state.downloadedIds.length}
                  playlistsCount={state.playlists.length}
                  likedCount={state.likedIds.length}
                  onUpdateSettings={updateSettings}
                  onClearCache={() => {
                    setState((prev) => ({ ...prev, recentSearches: [] }));
                    notify('Cache cleared.');
                  }}
                  onClearDownloads={() => {
                    setState((prev) => ({ ...prev, downloadedIds: [] }));
                    notify('Cleared downloads.');
                  }}
                  onRequestClearData={() => setConfirmClearOpen(true)}
                  onOpenEqualizer={() => setEqOpen(true)}
                  onOpenConnect={() => setConnectOpen(true)}
                  onNotify={notify}
                />
              )}

              {activeView === 'notifications' && (
                <NotificationsView
                  settings={state.settings}
                  recentTracks={recentTracks}
                  sleepLabel={sleepLabel}
                  onBack={() => setActiveView('home')}
                  onOpenSettings={() => navigateTo('settings')}
                />
              )}

              {activeView === 'ai' && (
                <AiFeaturesView
                  initialTab={aiTab}
                  region={activeRegion}
                  recentTracks={recentTracks}
                  onBack={() => setActiveView('home')}
                  onPlayTrack={playTrackNow}
                  onSavePlaylist={handleSaveGeneratedPlaylist}
                  onNotify={notify}
                />
              )}

              {activeView === 'social' && (
                <SocialHubView
                  initialTab={socialTab}
                  region={activeRegion}
                  currentTrack={currentTrack}
                  recentTracks={recentTracks}
                  shareListeningActivity={state.settings.shareListeningActivity}
                  onBack={() => setActiveView('home')}
                  onPlayTrack={playTrackNow}
                  onSavePlaylist={handleSaveGeneratedPlaylist}
                  onNotify={notify}
                />
              )}

              {activeView === 'wrapped' && (
                <WrappedView
                  history={state.playHistory}
                  tracksMap={state.tracks}
                  likedCount={state.likedIds.length}
                  onBack={() => setActiveView('home')}
                  onPlayTrack={(tr) => playTrackNow(tr)}
                />
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Mini Player: Artwork, Song Name, Artist, Device/Connect, Like, Play/Pause */}
      <BottomPlayer
        track={currentTrack}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        currentTime={currentTime}
        duration={duration}
        isLiked={currentTrack ? likedSet.has(currentTrack.id) : false}
        t={t}
        onTogglePlay={handleTogglePlay}
        onToggleLike={() => currentTrack && toggleLike(currentTrack)}
        onOpenConnect={() => setConnectOpen(true)}
        onOpenQueue={() => setQueueOpen((o) => !o)}
        onOpenFullPlayer={() => setFullPlayerOpen(true)}
      />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeView={activeView}
        t={t}
        onSelectView={navigateTo}
      />

      {/* Hidden YouTube audio bridge (only shown if explicitly toggled inside Full Player) */}
      <div
        className={
          playbackEngine === 'youtube' && showVideo
            ? 'glass-floating fixed z-50 bottom-[168px] lg:bottom-[104px] right-3 sm:right-4 w-[min(320px,calc(100vw-1.5rem))] overflow-hidden rounded-2xl shadow-2xl'
            : 'fixed -left-[9999px] top-0 w-[200px] h-[112px] opacity-0 pointer-events-none'
        }
      >
        {playbackEngine === 'youtube' && showVideo && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[var(--border-subtle)] bg-black/50">
            <span className="truncate text-xs font-medium text-white">
              {currentTrack?.title || 'Video'}
            </span>
            <button
              type="button"
              onClick={() => setShowVideo(false)}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2 py-1 text-[11px] font-medium text-white hover:bg-white/25 shrink-0"
              aria-label="Hide video"
            >
              <X className="h-3.5 w-3.5" />
              Hide
            </button>
          </div>
        )}
        <div className="aspect-video w-full bg-black">
          <div id="alok-youtube-host" className="h-full w-full" />
        </div>
      </div>

      {/* Full Screen Player & Lyrics */}
      <LyricsDrawer
        open={fullPlayerOpen}
        track={currentTrack}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        isLiked={currentTrack ? likedSet.has(currentTrack.id) : false}
        isDownloaded={currentTrack ? downloadedSet.has(currentTrack.id) : false}
        isHidden={currentTrack ? hiddenSet.has(currentTrack.id) : false}
        isExcludedTaste={currentTrack ? excludedTasteSet.has(currentTrack.id) : false}
        shuffle={activeQueue.shuffle}
        repeat={activeQueue.repeat}
        currentTime={currentTime}
        duration={duration}
        playbackSpeed={state.settings.playbackSpeed}
        animatedCanvas={state.settings.animatedCanvas}
        sleepLabel={sleepLabel}
        sleepMode={sleepMode}
        playlists={state.playlists}
        synced={syncedLyrics}
        plain={plainLyrics}
        instrumental={lyricsInstrumental}
        lyricsLoading={lyricsLoading}
        usingYouTube={playbackEngine === 'youtube'}
        videoVisible={showVideo}
        romanizeLyrics={state.settings.romanizeLyrics}
        onTogglePlay={handleTogglePlay}
        onPrev={() => handleStepQueue(-1, false)}
        onNext={() => handleStepQueue(1, true)}
        onToggleShuffle={() =>
          setState((prev) => ({
            ...prev,
            queues: prev.queues.map((q) =>
              q.id === prev.activeQueueId ? { ...q, shuffle: !q.shuffle } : q
            ),
          }))
        }
        onCycleRepeat={() =>
          setState((prev) => ({
            ...prev,
            queues: prev.queues.map((q) => {
              if (q.id !== prev.activeQueueId) return q;
              const next = q.repeat === 'off' ? 'all' : q.repeat === 'all' ? 'one' : 'off';
              return { ...q, repeat: next };
            }),
          }))
        }
        onToggleLike={() => currentTrack && toggleLike(currentTrack)}
        onToggleDownload={() => currentTrack && toggleDownload(currentTrack)}
        onToggleQueue={() => setQueueOpen((o) => !o)}
        onAddToQueue={() => currentTrack && addToQueue(currentTrack)}
        onAddToPlaylist={(plId) => currentTrack && addToPlaylist(plId, currentTrack)}
        onShareTrack={() =>
          currentTrack &&
          void handleShareText(
            `${currentTrack.title} — ${currentTrack.artist}${currentTrack.externalUrl ? ` (${currentTrack.externalUrl})` : ''}`,
            'Track link copied.'
          )
        }
        onShareLyrics={(text) =>
          void handleShareText(
            `"${text}"\n— ${currentTrack?.title} (${currentTrack?.artist})`,
            'Lyrics copied to clipboard.'
          )
        }
        onSetSpeed={(playbackSpeed) => updateSettings({ playbackSpeed })}
        onSetSleepTimer={handleSetSleepTimer}
        onToggleVideo={() => setShowVideo((v) => !v)}
        onToggleRomanize={() =>
          updateSettings({ romanizeLyrics: !state.settings.romanizeLyrics })
        }
        onOpenConnect={() => setConnectOpen(true)}
        onOpenArtist={openArtistByName}
        onOpenAlbum={(albumTitle, artistName, artworkUrl) =>
          openAlbum({
            id: `al-${albumTitle.toLowerCase().replace(/\s+/g, '-')}`,
            title: albumTitle,
            artist: artistName,
            artworkUrl,
            savedAt: 0,
          })
        }
        onStartSongRadio={(tr) => void handleStartSongRadio(tr)}
        onHideSong={handleHideSong}
        onExcludeFromTaste={handleExcludeFromTaste}
        onReportContent={(tr) =>
          notify(`Thanks — reported “${tr.title}” for review.`)
        }
        onSeek={handleSeek}
        onClose={() => setFullPlayerOpen(false)}
      />

      {/* Queue Drawer */}
      <QueueDrawer
        open={queueOpen}
        queues={state.queues}
        activeQueueId={state.activeQueueId}
        tracksMap={state.tracks}
        onSelectQueue={(id) => setState((prev) => ({ ...prev, activeQueueId: id }))}
        onCreateQueue={() =>
          setState((prev) => {
            const qId = `q-${Date.now()}`;
            return {
              ...prev,
              queues: [
                ...prev.queues,
                {
                  id: qId,
                  name: `Queue ${prev.queues.length + 1}`,
                  trackIds: [],
                  currentIndex: -1,
                  shuffle: false,
                  repeat: 'off',
                },
              ],
              activeQueueId: qId,
            };
          })
        }
        onPlayIndex={(idx) => {
          const tr = state.tracks[activeQueue.trackIds[idx]];
          if (!tr) return;
          setState((prev) => ({
            ...prev,
            queues: prev.queues.map((q) =>
              q.id === prev.activeQueueId ? { ...q, currentIndex: idx } : q
            ),
          }));
          void startTrackPlayback(tr);
        }}
        onMoveItem={(from, to) =>
          setState((prev) => ({
            ...prev,
            queues: prev.queues.map((q) => {
              if (q.id !== prev.activeQueueId) return q;
              const ids = [...q.trackIds];
              const [moved] = ids.splice(from, 1);
              ids.splice(to, 0, moved);
              let idx = q.currentIndex;
              if (idx === from) idx = to;
              else if (from < idx && to >= idx) idx -= 1;
              else if (from > idx && to <= idx) idx += 1;
              return { ...q, trackIds: ids, currentIndex: idx };
            }),
          }))
        }
        onRemoveIndex={(rmIdx) =>
          setState((prev) => ({
            ...prev,
            queues: prev.queues.map((q) => {
              if (q.id !== prev.activeQueueId) return q;
              const ids = q.trackIds.filter((_, i) => i !== rmIdx);
              const idx = rmIdx < q.currentIndex ? q.currentIndex - 1 : q.currentIndex;
              return { ...q, trackIds: ids, currentIndex: Math.min(idx, ids.length - 1) };
            }),
          }))
        }
        onClearQueue={() =>
          setState((prev) => ({
            ...prev,
            queues: prev.queues.map((q) =>
              q.id === prev.activeQueueId ? { ...q, trackIds: [], currentIndex: -1 } : q
            ),
          }))
        }
        onSmartReorderQueue={() => {
          const tracks = activeQueue.trackIds
            .map((id) => state.tracks[id])
            .filter(Boolean);
          const reordered = smartReorderTracks(tracks);
          const currentId = currentTrack?.id;
          setState((prev) => ({
            ...prev,
            queues: prev.queues.map((q) =>
              q.id === prev.activeQueueId
                ? {
                    ...q,
                    trackIds: reordered.map((r) => r.id),
                    currentIndex: currentId
                      ? reordered.findIndex((r) => r.id === currentId)
                      : 0,
                  }
                : q
            ),
          }));
          notify('Reordered queue.');
        }}
        onClose={() => setQueueOpen(false)}
      />

      {/* Equalizer (opened from Settings › Playback) */}
      <EqualizerPopover
        open={eqOpen}
        bands={state.settings.eqBands}
        preset={state.settings.eqPreset}
        playbackSpeed={state.settings.playbackSpeed}
        normalize={state.settings.normalizeVolume}
        onChangeBand={(index, gain) => {
          const next = [...state.settings.eqBands];
          next[index] = gain;
          updateSettings({ eqBands: next, eqPreset: 'Custom' });
        }}
        onSelectPreset={(name) => {
          const bands = EQ_PRESETS[name] || EQ_PRESETS.Flat;
          updateSettings({ eqBands: [...bands], eqPreset: name });
        }}
        onSpeedChange={(speed) => updateSettings({ playbackSpeed: speed })}
        onToggleNormalize={() =>
          updateSettings({ normalizeVolume: !state.settings.normalizeVolume })
        }
        onClose={() => setEqOpen(false)}
      />

      {/* Connect to a Device Modal */}
      {connectOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setConnectOpen(false)}
        >
          <div
            className="glass-floating w-full max-w-sm rounded-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Connect to a device
              </h3>
              <button
                type="button"
                onClick={() => setConnectOpen(false)}
                className="rounded-full p-1 text-[var(--text-muted)] hover:bg-white/10 hover:text-[var(--text-primary)]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2">
              {[
                { id: 'this' as const, label: 'This browser / PC', sub: 'Active output', icon: Laptop },
                { id: 'mobile' as const, label: 'Phone / iOS Safari', sub: 'System audio route', icon: Smartphone },
                { id: 'speaker' as const, label: 'External Speaker', sub: 'Bluetooth or AirPlay', icon: Speaker },
              ].map((d) => {
                const Icon = d.icon;
                const active = selectedDevice === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSelectedDevice(d.id);
                      setConnectOpen(false);
                      notify(`Output set to ${d.label}`);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5" style={{ color: active ? 'var(--accent)' : undefined }} />
                      <div>
                        <div className="text-xs font-semibold text-[var(--text-primary)]">
                          {d.label}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">{d.sub}</div>
                      </div>
                    </div>
                    {active && <Check className="h-4 w-4 text-[var(--accent)]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* New Playlist Modal */}
      {newPlaylistModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setNewPlaylistModalOpen(false)}
        >
          <div
            className="glass-floating w-full max-w-sm rounded-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              {newPlaylistCollab ? 'New Collaborative Playlist' : t.newPlaylist}
            </h3>
            <input
              type="text"
              autoFocus
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreatePlaylistConfirm()}
              placeholder="Playlist name…"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
            <label className="flex items-center justify-between gap-3 text-xs text-[var(--text-secondary)] cursor-pointer">
              <span>Collaborative playlist</span>
              <input
                type="checkbox"
                checked={newPlaylistCollab}
                onChange={(e) => setNewPlaylistCollab(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewPlaylistModalOpen(false)}
                className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)]"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleCreatePlaylistConfirm}
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)]"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Folder Modal */}
      {newFolderModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setNewFolderModalOpen(false)}
        >
          <div
            className="glass-floating w-full max-w-sm rounded-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Create Folder
            </h3>
            <input
              type="text"
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFolderConfirm()}
              placeholder="Folder name…"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewFolderModalOpen(false)}
                className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)]"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleCreateFolderConfirm}
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)]"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Data Confirm */}
      <ConfirmModal
        open={confirmClearOpen}
        title="Reset library & history?"
        description="This permanently clears your local playlists, likes, listening history, and settings from this browser."
        confirmLabel="Reset everything"
        cancelLabel={t.cancel}
        danger
        onConfirm={() => {
          audioEngine.pause();
          youtubeBridge.deactivate();
          setPlaybackEngine('html5');
          setShowVideo(false);
          setSleepEndsAt(null);
          setSleepEndOfTrack(false);
          setState(createInitialState());
          setConfirmClearOpen(false);
          setSelectedPlaylistId(null);
          notify('Local data reset.');
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="glass-floating fixed bottom-[104px] left-1/2 z-50 -translate-x-1/2 rounded-xl px-4 py-2 text-xs font-medium text-[var(--text-primary)] whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
