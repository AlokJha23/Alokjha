import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Clock,
  Disc3,
  Loader2,
  Mic2,
  Play,
  Search,
  User,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type { RegionConfig } from '../data/regions';
import {
  detectPastedLinkQuery,
  fetchMediaShows,
  searchByLyricLine,
  searchCatalog,
} from '../services/catalogApi';
import type { AlbumSummary, ArtistSummary, Playlist, Track } from '../types/music';
import { Artwork } from './Artwork';
import { TrackRow } from './TrackRow';

type SearchTab = 'all' | 'songs' | 'artists' | 'albums' | 'playlists' | 'podcasts' | 'profiles';

interface LyricHit {
  title: string;
  artist: string;
  album: string;
  excerpt: string;
}

const BROWSE_ALL_CATEGORIES = [
  { label: 'Pop', query: 'Pop hits', bg: 'from-pink-500/85 to-rose-600/85' },
  { label: 'Hip-Hop', query: 'Hip Hop rap hits', bg: 'from-amber-500/85 to-orange-700/85' },
  { label: 'Rock', query: 'Rock classics hits', bg: 'from-red-600/85 to-zinc-800/85' },
  { label: 'Bollywood', query: 'Bollywood hits', bg: 'from-orange-500/85 to-rose-700/85' },
  { label: 'Indie', query: 'Indie acoustic songs', bg: 'from-sky-500/85 to-indigo-700/85' },
  { label: 'Classical', query: 'Classical instrumental', bg: 'from-violet-600/85 to-indigo-800/85' },
  { label: 'Electronic', query: 'Electronic EDM dance', bg: 'from-cyan-500/85 to-blue-700/85' },
  { label: 'Romantic', query: 'Romantic love songs', bg: 'from-rose-500/85 to-pink-700/85' },
  { label: 'Workout', query: 'Gym workout energy songs', bg: 'from-lime-500/85 to-emerald-700/85' },
  { label: 'Party', query: 'Party dance hits', bg: 'from-fuchsia-500/85 to-purple-700/85' },
  { label: 'Chill', query: 'Chill lofi relax music', bg: 'from-teal-500/85 to-cyan-700/85' },
  { label: 'Focus', query: 'Study focus instrumental', bg: 'from-blue-500/85 to-slate-700/85' },
  { label: 'Sad', query: 'Sad emotional songs', bg: 'from-slate-500/85 to-indigo-900/85' },
  { label: 'Devotional', query: 'Devotional bhajan spiritual', bg: 'from-yellow-500/85 to-amber-700/85' },
  { label: 'Instrumental', query: 'Instrumental piano flute', bg: 'from-emerald-500/85 to-teal-800/85' },
  { label: 'Trending', query: 'Top trending hits', bg: 'from-green-500/85 to-emerald-700/85' },
];

interface SearchViewProps {
  region: RegionConfig;
  initialQuery: string;
  playlists: Playlist[];
  likedSet: Set<string>;
  savedAlbumIds: Set<string>;
  savedPodcastIds: Set<string>;
  followedArtistIds: Set<string>;
  recentSearches: string[];
  currentTrackId: string | null;
  isPlaying: boolean;
  onPlayTrack: (track: Track, list?: Track[]) => void;
  onToggleLike: (track: Track) => void;
  onAddToQueue: (track: Track) => void;
  onAddToPlaylist: (playlistId: string, track: Track) => void;
  onToggleSaveAlbum: (album: AlbumSummary) => void;
  onToggleSavePodcast: (item: AlbumSummary) => void;
  onToggleFollowArtist: (artist: ArtistSummary) => void;
  onOpenArtist: (artist: ArtistSummary) => void;
  onOpenAlbum: (album: AlbumSummary) => void;
  onAddRecentSearch: (q: string) => void;
  onRemoveRecentSearch: (q: string) => void;
  onClearRecentSearches: () => void;
  onOpenPlaylist: (id: string) => void;
  onOpenProfile: () => void;
}

export function SearchView({
  region,
  initialQuery,
  playlists,
  likedSet,
  savedAlbumIds,
  savedPodcastIds,
  followedArtistIds,
  recentSearches,
  currentTrackId,
  isPlaying,
  onPlayTrack,
  onToggleLike,
  onAddToQueue,
  onAddToPlaylist,
  onToggleSaveAlbum,
  onToggleSavePodcast,
  onToggleFollowArtist,
  onOpenArtist,
  onOpenAlbum,
  onAddRecentSearch,
  onRemoveRecentSearch,
  onClearRecentSearches,
  onOpenPlaylist,
  onOpenProfile,
}: SearchViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState<SearchTab>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [albums, setAlbums] = useState<AlbumSummary[]>([]);
  const [artists, setArtists] = useState<ArtistSummary[]>([]);
  const [podcasts, setPodcasts] = useState<AlbumSummary[]>([]);
  const [lyricHits, setLyricHits] = useState<LyricHit[]>([]);
  const [suggestOpen, setSuggestOpen] = useState(false);

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  const matchingPlaylists = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return playlists;
    return playlists.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [playlists, query]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const pool = [
      ...recentSearches,
      ...region.trendingSearches,
      ...BROWSE_ALL_CATEGORIES.map((c) => c.label),
    ];
    const seen = new Set<string>();
    return pool
      .filter((item) => {
        const lower = item.toLowerCase();
        if (lower === q || !lower.includes(q) || seen.has(lower)) return false;
        seen.add(lower);
        return true;
      })
      .slice(0, 6);
  }, [query, recentSearches, region.trendingSearches]);

  useEffect(() => {
    const raw = query.trim();
    if (!raw) {
      setTracks([]);
      setAlbums([]);
      setArtists([]);
      setPodcasts([]);
      setLyricHits([]);
      setError(null);
      return;
    }

    const effectiveQuery = detectPastedLinkQuery(raw) || raw;
    const targetCountry = region.itunesCountry;

    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        if (tab === 'podcasts') {
          const rows = await fetchMediaShows(effectiveQuery, 'podcast', 16, targetCountry);
          setPodcasts(rows);
        } else if (tab === 'profiles') {
          const cat = await searchCatalog(effectiveQuery, 12, targetCountry);
          setArtists(cat.artists);
        } else {
          const [catRes, podRes, lyrRes] = await Promise.allSettled([
            searchCatalog(effectiveQuery, 24, targetCountry),
            tab === 'all'
              ? fetchMediaShows(effectiveQuery, 'podcast', 4, targetCountry)
              : Promise.resolve([]),
            tab === 'all' && effectiveQuery.split(/\s+/).length >= 3
              ? searchByLyricLine(effectiveQuery)
              : Promise.resolve([]),
          ]);
          if (catRes.status === 'fulfilled') {
            setTracks(catRes.value.tracks);
            setAlbums(catRes.value.albums);
            setArtists(catRes.value.artists);
          }
          if (podRes.status === 'fulfilled') setPodcasts(podRes.value);
          if (lyrRes.status === 'fulfilled') setLyricHits(lyrRes.value.slice(0, 3));
        }
      } catch {
        setError('Could not reach the catalog right now. Please try again.');
      } finally {
        setLoading(false);
      }
    }, 320);

    return () => window.clearTimeout(timer);
  }, [query, tab, region.itunesCountry]);

  const commitQuery = (value: string) => {
    const clean = value.trim();
    setQuery(value);
    setSuggestOpen(false);
    if (clean) onAddRecentSearch(clean);
  };

  const tabs: { id: SearchTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'songs', label: 'Songs' },
    { id: 'artists', label: 'Artists' },
    { id: 'albums', label: 'Albums' },
    { id: 'playlists', label: 'Playlists' },
    { id: 'podcasts', label: 'Podcasts' },
    { id: 'profiles', label: 'Profiles' },
  ];

  const topResult = tracks[0] || null;
  const profileHitMatches =
    query.trim().length > 0 &&
    ('alok'.includes(query.trim().toLowerCase()) ||
      '@alok'.includes(query.trim().toLowerCase()));

  return (
    <div className="space-y-6 pb-10">
      {/* A. Search Bar + D. Suggestions */}
      <div className="space-y-3">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          Search
        </h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) {
              onAddRecentSearch(query.trim());
              setSuggestOpen(false);
            }
          }}
          className="relative max-w-2xl"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onFocus={() => setSuggestOpen(true)}
            onBlur={() => window.setTimeout(() => setSuggestOpen(false), 160)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSuggestOpen(true);
            }}
            placeholder="Songs, artists, albums, lyrics, podcasts, genres…"
            className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] py-3 pl-11 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {suggestOpen && suggestions.length > 0 && (
            <div className="glass-floating absolute left-0 right-0 top-13 z-30 rounded-2xl p-2 shadow-2xl">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onMouseDown={() => commitQuery(s)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  <Search className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  {s}
                </button>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* B. Search Categories */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Empty State: Recent Searches + Suggested + C. Browse All */}
      {!query.trim() && (
        <div className="space-y-7">
          {recentSearches.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <Clock className="h-4 w-4 text-[var(--accent)]" />
                  Recent searches
                </h2>
                <button
                  type="button"
                  onClick={onClearRecentSearches}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((item) => (
                  <div
                    key={item}
                    className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => commitQuery(item)}
                      className="pl-3.5 pr-2 py-1.5 font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
                    >
                      {item}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveRecentSearch(item)}
                      className="pr-2.5 pl-1 py-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      aria-label={`Remove ${item}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-2.5">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Suggested in {region.name}
            </h2>
            <div className="flex flex-wrap gap-2">
              {region.trendingSearches.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => commitQuery(s)}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                >
                  {s}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Browse All
            </h2>
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {BROWSE_ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => commitQuery(cat.query)}
                  className={`relative h-24 overflow-hidden rounded-2xl bg-gradient-to-br ${cat.bg} p-4 text-left shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98]`}
                >
                  <span className="font-display text-base font-bold text-white drop-shadow-sm">
                    {cat.label}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {loading && (
        <div className="flex items-center gap-2 py-8 text-sm text-[var(--text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
          Searching…
        </div>
      )}

      {error && (
        <div className="glass-card rounded-2xl p-5 text-sm text-[var(--text-secondary)]">
          {error}
        </div>
      )}

      {/* Lyric Matches when typing phrases */}
      {!loading && query.trim() && tab === 'all' && lyricHits.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
            <Mic2 className="h-3.5 w-3.5 text-[var(--accent)]" />
            Lyrics matches
          </h2>
          <div className="grid gap-2 sm:grid-cols-3">
            {lyricHits.map((h, i) => (
              <button
                key={`${h.title}-${i}`}
                type="button"
                onClick={async () => {
                  const res = await searchCatalog(`${h.artist} ${h.title}`, 4, region.itunesCountry);
                  if (res.tracks[0]) onPlayTrack(res.tracks[0], res.tracks);
                }}
                className="glass-card rounded-xl p-3 text-left hover:bg-[var(--bg-hover)]"
              >
                <div className="truncate text-sm font-semibold text-[var(--text-primary)]">{h.title}</div>
                <div className="truncate text-xs text-[var(--text-muted)]">{h.artist}</div>
                <div className="mt-1 line-clamp-1 text-xs italic text-[var(--accent)]">“{h.excerpt}”</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Songs */}
      {!loading &&
        query.trim() &&
        tracks.length > 0 &&
        (tab === 'all' || tab === 'songs') && (
          <div className={`grid gap-6 ${tab === 'all' ? 'lg:grid-cols-12' : ''}`}>
            {tab === 'all' && topResult && (
              <div className="lg:col-span-4">
                <h2 className="mb-3 text-xs font-semibold text-[var(--text-muted)]">
                  Top result
                </h2>
                <div className="glass-card flex flex-col justify-between rounded-2xl p-5">
                  <Artwork src={topResult.artworkUrl} alt={topResult.title} className="h-24 w-24" rounded="rounded-xl" />
                  <div className="mt-4">
                    <div className="font-display text-2xl font-bold text-[var(--text-primary)] leading-tight">
                      {topResult.title}
                    </div>
                    <div className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      {topResult.artist} · {topResult.genre || 'Music'}
                    </div>
                  </div>
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => onPlayTrack(topResult, tracks)}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--accent-contrast)]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Play
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className={tab === 'all' ? 'lg:col-span-8' : ''}>
              <h2 className="mb-3 text-xs font-semibold text-[var(--text-muted)]">
                Songs
              </h2>
              <div className="space-y-1">
                {(tab === 'all' ? tracks.slice(0, 6) : tracks).map((track, idx) => (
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
                    onPlay={() => onPlayTrack(track, tracks)}
                    onToggleLike={() => onToggleLike(track)}
                    onAddToQueue={() => onAddToQueue(track)}
                    onAddToPlaylist={(plId) => onAddToPlaylist(plId, track)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

      {/* Artists */}
      {!loading && query.trim() && artists.length > 0 && (tab === 'all' || tab === 'artists') && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-[var(--text-muted)]">Artists</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(tab === 'all' ? artists.slice(0, 8) : artists).map((ar) => {
              const followed = followedArtistIds.has(ar.id);
              return (
                <div key={ar.id} className="glass-card flex items-center justify-between gap-3 rounded-2xl p-3">
                  <button
                    type="button"
                    onClick={() => onOpenArtist(ar)}
                    className="flex min-w-0 items-center gap-3 text-left"
                  >
                    <Artwork src={ar.artworkUrl} alt={ar.name} className="h-12 w-12" rounded="rounded-full" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[var(--text-primary)]">{ar.name}</div>
                      <div className="truncate text-xs text-[var(--text-muted)]">{ar.genre || 'Artist'}</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFollowArtist(ar)}
                    className="shrink-0 rounded-full border border-[var(--border-subtle)] p-2 hover:bg-[var(--bg-hover)]"
                    style={{ color: followed ? 'var(--accent)' : 'var(--text-secondary)' }}
                    title={followed ? 'Following' : 'Follow'}
                  >
                    {followed ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Albums */}
      {!loading && query.trim() && albums.length > 0 && (tab === 'all' || tab === 'albums') && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-[var(--text-muted)]">Albums</h2>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {(tab === 'all' ? albums.slice(0, 6) : albums).map((al) => {
              const saved = savedAlbumIds.has(al.id);
              return (
                <div key={al.id} className="glass-card flex flex-col rounded-2xl p-3">
                  <button type="button" onClick={() => onOpenAlbum(al)} className="text-left">
                    <Artwork src={al.artworkUrl} alt={al.title} className="aspect-square w-full" rounded="rounded-xl" />
                    <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">{al.title}</div>
                    <div className="truncate text-xs text-[var(--text-secondary)]">{al.artist}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSaveAlbum(al)}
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
        </section>
      )}

      {/* Playlists */}
      {!loading &&
        query.trim() &&
        (tab === 'playlists' || (tab === 'all' && matchingPlaylists.length > 0)) && (
          <section className="space-y-3">
            <h2 className="text-xs font-semibold text-[var(--text-muted)]">
              Playlists ({matchingPlaylists.length})
            </h2>
            {matchingPlaylists.length === 0 ? (
              <div className="glass-card rounded-2xl p-6 text-sm text-[var(--text-secondary)]">
                No playlists match “{query}”.
              </div>
            ) : (
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                {matchingPlaylists.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => onOpenPlaylist(pl.id)}
                    className="glass-card flex items-center gap-3 rounded-xl p-3 text-left hover:bg-[var(--bg-hover)]"
                  >
                    {pl.coverUrl ? (
                      <Artwork src={pl.coverUrl} alt={pl.name} className="h-12 w-12" rounded="rounded-lg" />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Disc3 className="h-6 w-6" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[var(--text-primary)]">{pl.name}</div>
                      <div className="text-xs text-[var(--text-muted)] tabular-nums">{pl.trackIds.length} songs</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

      {/* Podcasts */}
      {!loading &&
        query.trim() &&
        podcasts.length > 0 &&
        (tab === 'all' || tab === 'podcasts') && (
          <section className="space-y-3">
            <h2 className="text-xs font-semibold text-[var(--text-muted)]">Podcasts</h2>
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {podcasts.map((pod) => {
                const saved = savedPodcastIds.has(pod.id);
                return (
                  <div key={pod.id} className="glass-card flex flex-col rounded-2xl p-3">
                    <Artwork src={pod.artworkUrl} alt={pod.title} className="aspect-square w-full" rounded="rounded-xl" />
                    <div className="mt-2.5 truncate text-sm font-semibold text-[var(--text-primary)]">{pod.title}</div>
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
          </section>
        )}

      {/* Profiles */}
      {!loading && query.trim() && tab === 'profiles' && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-[var(--text-muted)]">Profiles</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(profileHitMatches || artists.length === 0) && (
              <button
                type="button"
                onClick={onOpenProfile}
                className="glass-card flex items-center gap-3 rounded-2xl p-3 text-left hover:bg-[var(--bg-hover)]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">Alok</div>
                  <div className="text-xs text-[var(--text-muted)]">@alok · Profile</div>
                </div>
              </button>
            )}
            {artists.map((ar) => (
              <button
                key={`prof-${ar.id}`}
                type="button"
                onClick={() => onOpenArtist(ar)}
                className="glass-card flex items-center gap-3 rounded-2xl p-3 text-left hover:bg-[var(--bg-hover)]"
              >
                <Artwork src={ar.artworkUrl} alt={ar.name} className="h-12 w-12" rounded="rounded-full" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[var(--text-primary)]">{ar.name}</div>
                  <div className="truncate text-xs text-[var(--text-muted)]">Verified Artist</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
