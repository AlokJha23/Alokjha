import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  BookOpen,
  Clock,
  Disc3,
  Heart,
  Mic,
  Play,
  Settings,
  Sparkles,
  UserCheck,
  UserPlus,
  Wand2,
} from 'lucide-react';
import type { RegionConfig } from '../data/regions';
import { fetchMediaShows, searchCatalog } from '../services/catalogApi';
import { fetchRecommendations } from '../services/recommendationApi';
import type {
  AlbumSummary,
  ArtistSummary,
  BrandingConfig,
  OnboardingPreferences,
  PlayEvent,
  Playlist,
  RecommendationItem,
  SkipEvent,
  SongLanguage,
  SongMood,
  Track,
} from '../types/music';
import { Artwork } from './Artwork';
import { TrackRow } from './TrackRow';

type HomeFilter = 'all' | 'music' | 'podcasts' | 'audiobooks';

interface HomeViewProps {
  region: RegionConfig;
  branding: BrandingConfig;
  avatarColor: string;
  trendingTracks: Track[];
  trendingLoading: boolean;
  trendingError: string | null;
  recentTracks: Track[];
  playCounts: Record<string, number>;
  playlists: Playlist[];
  likedCount: number;
  likedSet: Set<string>;
  savedAlbums: AlbumSummary[];
  savedAlbumIds: Set<string>;
  savedPodcastIds: Set<string>;
  savedAudiobookIds: Set<string>;
  followedArtists: ArtistSummary[];
  followedArtistIds: Set<string>;
  currentTrackId: string | null;
  isPlaying: boolean;
  sleepLabel: string | null;
  notificationsEnabled: boolean;
  onRetryTrending: () => void;
  onPlayTrack: (track: Track, list?: Track[]) => void;
  onToggleLike: (track: Track) => void;
  onToggleSaveAlbum: (album: AlbumSummary) => void;
  onToggleSavePodcast: (item: AlbumSummary) => void;
  onToggleSaveAudiobook: (item: AlbumSummary) => void;
  onToggleFollowArtist: (artist: ArtistSummary) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (playlistId: string, track: Track) => void;
  onOpenArtist: (artist: ArtistSummary) => void;
  onOpenAlbum: (album: AlbumSummary) => void;
  onOpenPlaylist: (id: string) => void;
  onOpenLiked: () => void;
  onPlayMix: (mixTitle: string, query: string) => void;
  onGoProfile: () => void;
  onGoSettings: () => void;
  onGoNotifications: () => void;
  onGoAi: (tab: 'dj' | 'playlist') => void;
  onGoSocial: (tab: 'blend' | 'jam') => void;
  onGoWrapped: () => void;
  tracksMap: Record<string, Track>;
  playHistory: PlayEvent[];
  skipEvents: SkipEvent[];
  likedIds: string[];
  playlistAddedIds: string[];
  hiddenTrackIds: string[];
  excludedTasteTrackIds: string[];
  onboardingPreferences: OnboardingPreferences;
  onSaveOnboarding: (prefs: OnboardingPreferences) => void;
}

const ONBOARDING_LANGUAGES: Array<{ id: SongLanguage; label: string }> = [
  { id: 'hindi', label: 'Hindi' },
  { id: 'punjabi', label: 'Punjabi' },
  { id: 'english', label: 'English' },
  { id: 'bhojpuri', label: 'Bhojpuri' },
  { id: 'tamil', label: 'Tamil' },
  { id: 'telugu', label: 'Telugu' },
  { id: 'urdu', label: 'Urdu' },
];

const MOOD_CHIPS: Array<{ id: SongMood; label: string }> = [
  { id: 'romantic', label: 'Romantic' },
  { id: 'energetic', label: 'Energetic' },
  { id: 'chill', label: 'Chill' },
  { id: 'party', label: 'Party' },
  { id: 'sad', label: 'Sad' },
  { id: 'focus', label: 'Focus' },
  { id: 'devotional', label: 'Devotional' },
  { id: 'happy', label: 'Happy' },
];

export function HomeView({
  region,
  branding,
  avatarColor,
  trendingTracks,
  trendingLoading,
  trendingError,
  recentTracks,
  playCounts,
  playlists,
  likedCount,
  likedSet,
  savedAlbums,
  savedAlbumIds,
  savedPodcastIds,
  savedAudiobookIds,
  followedArtists,
  followedArtistIds,
  currentTrackId,
  isPlaying,
  sleepLabel,
  notificationsEnabled,
  onRetryTrending,
  onPlayTrack,
  onToggleLike,
  onToggleSaveAlbum,
  onToggleSavePodcast,
  onToggleSaveAudiobook,
  onToggleFollowArtist,
  onAddToQueue,
  onAddToPlaylist,
  onOpenArtist,
  onOpenAlbum,
  onOpenPlaylist,
  onOpenLiked,
  onPlayMix,
  onGoProfile,
  onGoSettings,
  onGoNotifications,
  onGoAi,
  onGoSocial,
  onGoWrapped,
  tracksMap,
  playHistory,
  skipEvents,
  likedIds,
  playlistAddedIds,
  hiddenTrackIds,
  excludedTasteTrackIds,
  onboardingPreferences,
  onSaveOnboarding,
}: HomeViewProps) {
  const [filter, setFilter] = useState<HomeFilter>('all');
  const [popularAlbums, setPopularAlbums] = useState<AlbumSummary[]>([]);
  const [popularArtists, setPopularArtists] = useState<ArtistSummary[]>([]);
  const [newReleases, setNewReleases] = useState<Track[]>([]);
  const [podcasts, setPodcasts] = useState<AlbumSummary[]>([]);
  const [audiobooks, setAudiobooks] = useState<AlbumSummary[]>([]);
  const [showsLoading, setShowsLoading] = useState(false);

  // Smart recommendation state
  const [recommendedToday, setRecommendedToday] = useState<RecommendationItem[]>([]);
  const [discoverWeeklyItems, setDiscoverWeeklyItems] = useState<RecommendationItem[]>([]);
  const [dailyMixItems, setDailyMixItems] = useState<RecommendationItem[]>([]);
  const [similarItems, setSimilarItems] = useState<RecommendationItem[]>([]);
  const [moodItems, setMoodItems] = useState<RecommendationItem[]>([]);
  const [selectedMood, setSelectedMood] = useState<SongMood>('romantic');
  const [pickLangs, setPickLangs] = useState<SongLanguage[]>(
    onboardingPreferences.languages.length > 0 ? onboardingPreferences.languages : ['hindi']
  );
  const [pickMoods, setPickMoods] = useState<SongMood[]>(
    onboardingPreferences.moods.length > 0 ? onboardingPreferences.moods : ['romantic', 'energetic']
  );
  const [dismissedOnboarding, setDismissedOnboarding] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      searchCatalog(region.albumQuery, 12, region.itunesCountry),
      searchCatalog(region.releaseQuery, 12, region.itunesCountry),
    ]).then(([albumsRes, releasesRes]) => {
      if (cancelled) return;
      if (albumsRes.status === 'fulfilled') {
        setPopularAlbums(albumsRes.value.albums.slice(0, 8));
        setPopularArtists(albumsRes.value.artists.slice(0, 10));
      }
      if (releasesRes.status === 'fulfilled') {
        setNewReleases(releasesRes.value.tracks.slice(0, 8));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [region.code, region.albumQuery, region.releaseQuery, region.itunesCountry]);

  useEffect(() => {
    if (filter !== 'podcasts' || podcasts.length > 0) return;
    setShowsLoading(true);
    fetchMediaShows(region.podcastQuery, 'podcast', 12, region.itunesCountry)
      .then((rows) => setPodcasts(rows))
      .finally(() => setShowsLoading(false));
  }, [filter, podcasts.length, region.podcastQuery, region.itunesCountry]);

  useEffect(() => {
    if (filter !== 'audiobooks' || audiobooks.length > 0) return;
    setShowsLoading(true);
    fetchMediaShows(region.audiobookQuery, 'audiobook', 12, region.itunesCountry)
      .then((rows) => setAudiobooks(rows))
      .finally(() => setShowsLoading(false));
  }, [filter, audiobooks.length, region.audiobookQuery, region.itunesCountry]);

  const activeSeedTrack = useMemo(() => {
    if (currentTrackId && tracksMap[currentTrackId]) return tracksMap[currentTrackId];
    return recentTracks[0] || null;
  }, [currentTrackId, tracksMap, recentTracks]);

  const candidatePool = useMemo(() => {
    const map = new Map<string, Track>();
    for (const tr of trendingTracks) map.set(tr.id, tr);
    for (const tr of newReleases) map.set(tr.id, tr);
    for (const tr of Object.values(tracksMap)) map.set(tr.id, tr);
    return Array.from(map.values());
  }, [trendingTracks, newReleases, tracksMap]);

  const followedArtistNames = useMemo(
    () => followedArtists.map((a) => a.name),
    [followedArtists]
  );

  // Debounced fetch for personalized smart recommendation shelves
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const basePayload = {
        candidates: candidatePool,
        region: region.code,
        history: playHistory,
        skipEvents,
        likedIds,
        playlistTrackIds: playlistAddedIds,
        followedArtists: followedArtistNames,
        hiddenTrackIds,
        excludedTasteTrackIds,
        playCounts,
        onboarding: onboardingPreferences,
      };

      Promise.allSettled([
        fetchRecommendations({ ...basePayload, mode: 'trending_for_you', limit: 8 }),
        fetchRecommendations({ ...basePayload, mode: 'discover_weekly', limit: 12 }),
        fetchRecommendations({ ...basePayload, mode: 'daily_mix', limit: 12 }),
        activeSeedTrack
          ? fetchRecommendations({
              ...basePayload,
              mode: 'similar',
              seedTrack: activeSeedTrack,
              limit: 8,
            })
          : Promise.resolve(null),
      ]).then(([trRes, dwRes, dmRes, simRes]) => {
        if (cancelled) return;
        if (trRes.status === 'fulfilled' && trRes.value) {
          setRecommendedToday(trRes.value.items);
        }
        if (dwRes.status === 'fulfilled' && dwRes.value) {
          setDiscoverWeeklyItems(dwRes.value.items);
        }
        if (dmRes.status === 'fulfilled' && dmRes.value) {
          setDailyMixItems(dmRes.value.items);
        }
        if (simRes.status === 'fulfilled' && simRes.value) {
          setSimilarItems(simRes.value.items);
        } else {
          setSimilarItems([]);
        }
      });
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    region.code,
    playHistory.length,
    skipEvents.length,
    likedIds.length,
    playlistAddedIds.length,
    hiddenTrackIds.length,
    excludedTasteTrackIds.length,
    onboardingPreferences.completed,
    onboardingPreferences.languages.join(','),
    onboardingPreferences.moods.join(','),
    activeSeedTrack?.id,
    trendingTracks.length,
    newReleases.length,
    followedArtistNames.join(','),
  ]);

  // Debounced mood-based recommendations
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      fetchRecommendations({
        mode: 'mood',
        mood: selectedMood,
        candidates: candidatePool,
        region: region.code,
        history: playHistory,
        skipEvents,
        likedIds,
        playlistTrackIds: playlistAddedIds,
        followedArtists: followedArtistNames,
        hiddenTrackIds,
        excludedTasteTrackIds,
        playCounts,
        onboarding: onboardingPreferences,
        limit: 8,
      }).then((out) => {
        if (!cancelled) setMoodItems(out.items);
      });
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    selectedMood,
    region.code,
    playHistory.length,
    skipEvents.length,
    likedIds.length,
    onboardingPreferences.completed,
    onboardingPreferences.languages.join(','),
    trendingTracks.length,
  ]);

  const showOnboardingPicker =
    playHistory.length === 0 &&
    likedIds.length === 0 &&
    !onboardingPreferences.completed &&
    !dismissedOnboarding;

  // Daylist based on time of day
  const daylist = useMemo(() => {
    const h = new Date().getHours();
    if (h < 11) return region.daylist.morning;
    if (h < 16) return region.daylist.midday;
    if (h < 21) return region.daylist.evening;
    return region.daylist.night;
  }, [region.daylist]);

  // On Repeat / Based on listening
  const onRepeatTracks = useMemo(() => {
    const ranked = trendingTracks
      .filter((tr) => (playCounts[tr.id] || 0) > 0)
      .sort((a, b) => (playCounts[b.id] || 0) - (playCounts[a.id] || 0));
    return ranked.length >= 2 ? ranked.slice(0, 6) : recentTracks.slice(0, 6);
  }, [playCounts, recentTracks, trendingTracks]);

  const madeForYouCards = useMemo(
    () => [
      {
        id: 'mfy-discover-weekly',
        title: 'Discover Weekly',
        subtitle: 'Fresh picks matched to your taste',
        cover: discoverWeeklyItems[0]?.track.artworkUrl || region.madeForYou[0]?.cover || '',
        action: () =>
          discoverWeeklyItems.length > 0
            ? onPlayTrack(
                discoverWeeklyItems[0].track,
                discoverWeeklyItems.map((i) => i.track)
              )
            : onPlayMix('Discover Weekly', region.madeForYou[0]?.query || region.trendingQueries[0]),
      },
      {
        id: 'mfy-daily-mix',
        title: 'Daily Mix 1',
        subtitle: 'Balanced for your language & mood',
        cover: dailyMixItems[0]?.track.artworkUrl || region.madeForYou[1]?.cover || '',
        action: () =>
          dailyMixItems.length > 0
            ? onPlayTrack(
                dailyMixItems[0].track,
                dailyMixItems.map((i) => i.track)
              )
            : onPlayMix('Daily Mix 1', region.madeForYou[1]?.query || region.trendingQueries[0]),
      },
      ...region.madeForYou.slice(2).map((m) => ({
        id: m.id,
        title: m.title,
        subtitle: m.subtitle,
        cover: m.cover,
        action: () => onPlayMix(m.title, m.query),
      })),
      {
        id: 'mfy-on-repeat',
        title: 'On Repeat',
        subtitle: 'Songs you play the most',
        cover: region.madeForYou[0]?.cover || '',
        action: () =>
          onRepeatTracks[0]
            ? onPlayTrack(onRepeatTracks[0], onRepeatTracks)
            : onPlayMix('On Repeat', region.trendingQueries[0]),
      },
      {
        id: 'mfy-rewind',
        title: 'Repeat Rewind',
        subtitle: 'Past favorites back in rotation',
        cover: region.madeForYou[1]?.cover || '',
        action: () => onPlayMix('Repeat Rewind', `${region.trendingQueries[0]} classic`),
      },
      {
        id: 'mfy-time-capsule',
        title: 'Your Time Capsule',
        subtitle: 'Throwback songs for your mood',
        cover: region.madeForYou[2]?.cover || '',
        action: () => onPlayMix('Your Time Capsule', `${region.name} retro hits`),
      },
      {
        id: 'mfy-daylist',
        title: daylist.title,
        subtitle: 'Daylist · Updated for this hour',
        cover: region.madeForYou[3]?.cover || '',
        action: () => onPlayMix(daylist.title, daylist.query),
      },
      {
        id: 'mfy-blend',
        title: 'Blend',
        subtitle: 'Combine taste with friends',
        cover: region.featuredCollections[1]?.cover || '',
        action: () => onGoSocial('blend'),
      },
      {
        id: 'mfy-ai-playlist',
        title: 'AI Playlist',
        subtitle: 'Generate playlists from prompts',
        cover: region.featuredCollections[2]?.cover || '',
        action: () => onGoAi('playlist'),
      },
      {
        id: 'mfy-ai-dj',
        title: 'Your DJ',
        subtitle: 'Personalized AI music host',
        cover: region.featuredCollections[0]?.cover || '',
        action: () => onGoAi('dj'),
      },
    ],
    [region, daylist, discoverWeeklyItems, dailyMixItems, onRepeatTracks, onPlayMix, onPlayTrack, onGoSocial, onGoAi]
  );

  const similarArtists = useMemo(
    () =>
      popularArtists.filter((a) => !followedArtistIds.has(a.id)).slice(0, 6),
    [popularArtists, followedArtistIds]
  );

  const showMusic = filter === 'all' || filter === 'music';

  return (
    <div className="space-y-8 pb-10">
      {/* A. Top Navigation Bar */}
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={onGoProfile}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold text-black shadow-md transition-transform hover:scale-105"
              style={{ backgroundColor: avatarColor || '#1db954' }}
              title="Profile"
              aria-label="Profile"
            >
              {(branding.appName || 'A').charAt(0).toUpperCase()}
            </button>

            {(
              [
                { id: 'all', label: 'All' },
                { id: 'music', label: 'Music' },
                { id: 'podcasts', label: 'Podcasts' },
                { id: 'audiobooks', label: 'Audiobooks' },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === chip.id
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onGoNotifications}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              {notificationsEnabled && sleepLabel && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--accent)]" />
              )}
            </button>
            <button
              type="button"
              onClick={onGoWrapped}
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              aria-label="Recently Played & Wrapped"
              title="Recently Played & Wrapped"
            >
              <Clock className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onGoSettings}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Music & All View */}
      {showMusic && (
        <>
          {/* Cold-Start Onboarding Taste Picker (only for brand-new users) */}
          {showOnboardingPicker && (
            <section className="glass-card rounded-2xl p-4 sm:p-5 space-y-3 border border-[var(--accent)]/30">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Personalize your music feed
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Pick the languages and moods you love so recommendations match from song one.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDismissedOnboarding(true)}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                >
                  Skip
                </button>
              </div>
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Languages
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ONBOARDING_LANGUAGES.map((lang) => {
                    const active = pickLangs.includes(lang.id);
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() =>
                          setPickLangs((prev) =>
                            prev.includes(lang.id)
                              ? prev.filter((x) => x !== lang.id)
                              : [...prev, lang.id]
                          )
                        }
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                        }`}
                      >
                        {lang.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Moods
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MOOD_CHIPS.map((m) => {
                    const active = pickMoods.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setPickMoods((prev) =>
                            prev.includes(m.id)
                              ? prev.filter((x) => x !== m.id)
                              : [...prev, m.id]
                          )
                        }
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onSaveOnboarding({
                      languages: pickLangs.length > 0 ? pickLangs : ['hindi'],
                      genres: [],
                      moods: pickMoods,
                      completed: true,
                    })
                  }
                  className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-[var(--accent-contrast)]"
                >
                  Save preferences
                </button>
              </div>
            </section>
          )}

          {/* B. Quick Access Section */}
          <section className="grid gap-2.5 grid-cols-2 lg:grid-cols-3">
            <button
              type="button"
              onClick={onOpenLiked}
              className="glass-card flex items-center gap-3 overflow-hidden rounded-xl pr-3 text-left transition-colors hover:bg-[var(--bg-hover)]"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[var(--accent-soft)] text-[var(--accent)]">
                <Heart className="h-6 w-6 fill-current" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                  Liked Songs
                </div>
                <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {likedCount} songs
                </div>
              </div>
            </button>

            {region.madeForYou.slice(0, 2).map((mix) => (
              <button
                key={`qa-${mix.id}`}
                type="button"
                onClick={() => onPlayMix(mix.title, mix.query)}
                className="glass-card group flex items-center gap-3 overflow-hidden rounded-xl pr-3 text-left transition-colors hover:bg-[var(--bg-hover)]"
              >
                <img
                  src={mix.cover}
                  alt={mix.title}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 shrink-0 object-cover"
                />
                <span className="min-w-0 flex-1 truncate text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                  {mix.title}
                </span>
                <span className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] opacity-0 transition-opacity group-hover:opacity-100">
                  <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                </span>
              </button>
            ))}

            {savedAlbums[0] && (
              <button
                type="button"
                onClick={() => onOpenAlbum(savedAlbums[0])}
                className="glass-card flex items-center gap-3 overflow-hidden rounded-xl pr-3 text-left hover:bg-[var(--bg-hover)]"
              >
                <Artwork src={savedAlbums[0].artworkUrl} alt={savedAlbums[0].title} className="h-14 w-14" rounded="rounded-none" />
                <span className="truncate text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                  {savedAlbums[0].title}
                </span>
              </button>
            )}

            {followedArtists[0] && (
              <button
                type="button"
                onClick={() => onOpenArtist(followedArtists[0])}
                className="glass-card flex items-center gap-3 overflow-hidden rounded-xl pr-3 text-left hover:bg-[var(--bg-hover)]"
              >
                <Artwork src={followedArtists[0].artworkUrl} alt={followedArtists[0].name} className="h-14 w-14" rounded="rounded-none" />
                <span className="truncate text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                  {followedArtists[0].name}
                </span>
              </button>
            )}

            {playlists.slice(0, 1).map((pl) => (
              <button
                key={`qa-pl-${pl.id}`}
                type="button"
                onClick={() => onOpenPlaylist(pl.id)}
                className="glass-card flex items-center gap-3 overflow-hidden rounded-xl pr-3 text-left hover:bg-[var(--bg-hover)]"
              >
                {pl.coverUrl ? (
                  <Artwork src={pl.coverUrl} alt={pl.name} className="h-14 w-14" rounded="rounded-none" />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[var(--bg-elevated)] text-[var(--accent)]">
                    <Disc3 className="h-6 w-6" />
                  </div>
                )}
                <span className="truncate text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                  {pl.name}
                </span>
              </button>
            ))}
          </section>

          {/* C. Made For You */}
          <section className="space-y-3">
            <div className="flex items-end justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Made For You
              </h2>
              <button
                type="button"
                onClick={() => onGoAi('dj')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                <Wand2 className="h-3.5 w-3.5" />
                Open AI DJ
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {madeForYouCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={card.action}
                  className="glass-card group flex w-40 shrink-0 flex-col rounded-2xl p-3 text-left transition-colors hover:bg-[var(--bg-hover)]"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[var(--bg-elevated)]">
                    {card.cover ? (
                      <img
                        src={card.cover}
                        alt={card.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[var(--accent)]">
                        <Sparkles className="h-8 w-8" />
                      </div>
                    )}
                    <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] shadow-md opacity-90 sm:opacity-0 transition-opacity group-hover:opacity-100">
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    </span>
                  </div>
                  <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                    {card.title}
                  </div>
                  <div className="line-clamp-1 text-xs text-[var(--text-muted)]">
                    {card.subtitle}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* D1. Recommended for Today / Trending For You */}
          <section className="space-y-3">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Recommended for Today
              </h2>
              <span className="text-xs text-[var(--text-muted)]">
                Personalized for {region.name}
              </span>
            </div>

            {trendingLoading && recommendedToday.length === 0 ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-14 rounded-xl bg-[var(--bg-surface)] animate-pulse" />
                ))}
              </div>
            ) : trendingError && recommendedToday.length === 0 ? (
              <div className="glass-card rounded-2xl p-6 text-center">
                <p className="text-sm text-[var(--text-secondary)]">{trendingError}</p>
                <button
                  type="button"
                  onClick={onRetryTrending}
                  className="mt-3 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[var(--accent-contrast)]"
                >
                  Retry
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {(recommendedToday.length > 0
                  ? recommendedToday
                  : trendingTracks.slice(0, 8).map((track) => ({ track, reason: '' }))
                ).map((item, idx, arr) => {
                  const track = item.track;
                  const queueList = arr.map((x) => x.track);
                  return (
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
                      reasonSubtitle={item.reason || undefined}
                      onPlay={() => onPlayTrack(track, queueList)}
                      onToggleLike={() => onToggleLike(track)}
                      onAddToQueue={() => onAddToQueue(track)}
                      onAddToPlaylist={(plId) => onAddToPlaylist(plId, track)}
                    />
                  );
                })}
              </div>
            )}
          </section>

          {/* D1b. Similar Songs (based on active or most recent song) */}
          {activeSeedTrack && similarItems.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-end justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)] truncate">
                  Similar to {activeSeedTrack.title}
                </h2>
                <span className="text-xs text-[var(--text-muted)] shrink-0 capitalize">
                  {activeSeedTrack.language && activeSeedTrack.language !== 'unknown'
                    ? activeSeedTrack.language
                    : 'Matched sound'}
                </span>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                {similarItems.map((item) => (
                  <button
                    key={`sim-tr-${item.track.id}`}
                    type="button"
                    onClick={() =>
                      onPlayTrack(
                        item.track,
                        similarItems.map((x) => x.track)
                      )
                    }
                    className="glass-card group flex w-40 shrink-0 flex-col rounded-2xl p-3 text-left transition-colors hover:bg-[var(--bg-hover)]"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[var(--bg-elevated)]">
                      <Artwork
                        src={item.track.artworkUrl}
                        alt={item.track.title}
                        className="h-full w-full"
                        rounded="rounded-xl"
                      />
                      <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] shadow-md opacity-90 sm:opacity-0 transition-opacity group-hover:opacity-100">
                        <Play className="h-4 w-4 fill-current ml-0.5" />
                      </span>
                    </div>
                    <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                      {item.track.title}
                    </div>
                    <div className="truncate text-xs text-[var(--text-muted)]">
                      {item.track.artist}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-[11px] text-[var(--accent)]/90">
                      {item.reason}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* D1c. Mood-Based Recommendations */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Mood Recommendations
              </h2>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {MOOD_CHIPS.map((m) => (
                <button
                  key={`mood-${m.id}`}
                  type="button"
                  onClick={() => setSelectedMood(m.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedMood === m.id
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {moodItems.length > 0 && (
              <div className="grid gap-2.5 grid-cols-1 sm:grid-cols-2">
                {moodItems.slice(0, 6).map((item, idx) => (
                  <TrackRow
                    key={`mood-row-${item.track.id}`}
                    track={item.track}
                    index={idx}
                    isCurrent={currentTrackId === item.track.id}
                    isPlaying={isPlaying}
                    isLiked={likedSet.has(item.track.id)}
                    compact
                    keyNotation="camelot"
                    playlists={playlists}
                    showBpmKey={false}
                    reasonSubtitle={item.reason}
                    onPlay={() =>
                      onPlayTrack(
                        item.track,
                        moodItems.map((x) => x.track)
                      )
                    }
                    onToggleLike={() => onToggleLike(item.track)}
                    onAddToQueue={() => onAddToQueue(item.track)}
                    onAddToPlaylist={(plId) => onAddToPlaylist(plId, item.track)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* D2. Popular Albums */}
          {popularAlbums.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Popular Albums
              </h2>
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                {popularAlbums.slice(0, 4).map((al) => {
                  const saved = savedAlbumIds.has(al.id);
                  return (
                    <div
                      key={al.id}
                      className="glass-card flex flex-col rounded-2xl p-3 transition-colors hover:bg-[var(--bg-hover)]"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenAlbum(al)}
                        className="text-left"
                      >
                        <Artwork src={al.artworkUrl} alt={al.title} className="aspect-square w-full" rounded="rounded-xl" />
                        <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                          {al.title}
                        </div>
                        <div className="truncate text-xs text-[var(--text-muted)]">
                          {al.artist} {al.year ? `· ${al.year}` : ''}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSaveAlbum(al)}
                        className="mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-[11px] font-medium hover:bg-[var(--bg-elevated)]"
                        style={{ color: saved ? 'var(--accent)' : 'var(--text-secondary)' }}
                      >
                        <Bookmark className="h-3 w-3" style={{ fill: saved ? 'var(--accent)' : 'none' }} />
                        {saved ? 'Saved' : 'Save album'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* D3. New Releases */}
          {newReleases.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                New Releases
              </h2>
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                {newReleases.slice(0, 4).map((tr) => (
                  <button
                    key={`rel-${tr.id}`}
                    type="button"
                    onClick={() => onPlayTrack(tr, newReleases)}
                    className="glass-card flex items-center gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-[var(--bg-hover)]"
                  >
                    <Artwork src={tr.artworkUrl} alt={tr.title} className="h-12 w-12" rounded="rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {tr.title}
                      </div>
                      <div className="truncate text-xs text-[var(--text-muted)]">
                        {tr.artist}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* D4. Based on Your Listening / Recently Played */}
          {recentTracks.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Based on Your Listening
              </h2>
              <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                {recentTracks.slice(0, 8).map((tr) => (
                  <button
                    key={`rec-${tr.id}`}
                    type="button"
                    onClick={() => onPlayTrack(tr, recentTracks)}
                    className="glass-card flex w-36 shrink-0 flex-col rounded-2xl p-3 text-left hover:bg-[var(--bg-hover)]"
                  >
                    <Artwork src={tr.artworkUrl} alt={tr.title} className="aspect-square w-full" rounded="rounded-xl" />
                    <div className="mt-2 truncate text-xs font-semibold text-[var(--text-primary)]">
                      {tr.title}
                    </div>
                    <div className="truncate text-[11px] text-[var(--text-muted)]">
                      {tr.artist}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* D5. Popular Artists */}
          {popularArtists.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Popular Artists
              </h2>
              <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                {popularArtists.map((ar) => {
                  const followed = followedArtistIds.has(ar.id);
                  return (
                    <div
                      key={ar.id}
                      className="glass-card flex w-36 shrink-0 flex-col items-center rounded-2xl p-3 text-center"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenArtist(ar)}
                        className="flex flex-col items-center"
                      >
                        <Artwork src={ar.artworkUrl} alt={ar.name} className="h-24 w-24" rounded="rounded-full" />
                        <div className="mt-2.5 w-28 truncate text-sm font-semibold text-[var(--text-primary)]">
                          {ar.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {ar.genre || 'Artist'}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFollowArtist(ar)}
                        className="mt-2 inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-medium hover:bg-[var(--bg-hover)]"
                        style={{ color: followed ? 'var(--accent)' : 'var(--text-secondary)' }}
                      >
                        {followed ? <UserCheck className="h-3 w-3" /> : <UserPlus className="h-3 w-3" />}
                        {followed ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* D6. Similar to Your Favorite Artists & Featured Playlists */}
          {similarArtists.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Similar to Your Favorite Artists
              </h2>
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
                {similarArtists.map((ar) => (
                  <button
                    key={`sim-${ar.id}`}
                    type="button"
                    onClick={() => onOpenArtist(ar)}
                    className="glass-card flex flex-col items-center rounded-2xl p-3 text-center hover:bg-[var(--bg-hover)]"
                  >
                    <Artwork src={ar.artworkUrl} alt={ar.name} className="h-20 w-20" rounded="rounded-full" />
                    <div className="mt-2 w-full truncate text-xs font-semibold text-[var(--text-primary)]">
                      {ar.name}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Featured Playlists
            </h2>
            <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
              {region.featuredCollections.map((col) => (
                <button
                  key={`fp-${col.id}`}
                  type="button"
                  onClick={() => onPlayMix(col.title, col.query)}
                  className="glass-card group flex flex-col rounded-2xl p-3 text-left hover:bg-[var(--bg-hover)]"
                >
                  <img
                    src={col.cover}
                    alt={col.title}
                    referrerPolicy="no-referrer"
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                  <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                    {col.title}
                  </div>
                  <div className="line-clamp-1 text-xs text-[var(--text-muted)]">
                    {col.subtitle}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Podcasts Filter View */}
      {filter === 'podcasts' && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Mic className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Podcasts
            </h2>
          </div>
          {showsLoading ? (
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-52 rounded-2xl bg-[var(--bg-surface)] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {podcasts.map((pod) => {
                const saved = savedPodcastIds.has(pod.id);
                return (
                  <div key={pod.id} className="glass-card flex flex-col rounded-2xl p-3">
                    <Artwork src={pod.artworkUrl} alt={pod.title} className="aspect-square w-full" rounded="rounded-xl" />
                    <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                      {pod.title}
                    </div>
                    <div className="truncate text-xs text-[var(--text-muted)]">{pod.artist}</div>
                    <button
                      type="button"
                      onClick={() => onToggleSavePodcast(pod)}
                      className="mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-[11px] font-medium"
                      style={{ color: saved ? 'var(--accent)' : 'var(--text-secondary)' }}
                    >
                      <Bookmark className="h-3 w-3" style={{ fill: saved ? 'var(--accent)' : 'none' }} />
                      {saved ? 'Following' : 'Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Audiobooks Filter View */}
      {filter === 'audiobooks' && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Audiobooks
            </h2>
          </div>
          {showsLoading ? (
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-52 rounded-2xl bg-[var(--bg-surface)] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {audiobooks.map((bk) => {
                const saved = savedAudiobookIds.has(bk.id);
                return (
                  <div key={bk.id} className="glass-card flex flex-col rounded-2xl p-3">
                    <Artwork src={bk.artworkUrl} alt={bk.title} className="aspect-square w-full" rounded="rounded-xl" />
                    <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">
                      {bk.title}
                    </div>
                    <div className="truncate text-xs text-[var(--text-muted)]">{bk.artist}</div>
                    <button
                      type="button"
                      onClick={() => onToggleSaveAudiobook(bk)}
                      className="mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-[11px] font-medium"
                      style={{ color: saved ? 'var(--accent)' : 'var(--text-secondary)' }}
                    >
                      <Bookmark className="h-3 w-3" style={{ fill: saved ? 'var(--accent)' : 'none' }} />
                      {saved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
