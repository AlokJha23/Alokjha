import { estimateTrackAudioMeta } from '../data/presets';
import { classifyTrack } from './songIntelligence';
import type {
  AlbumSummary,
  ArtistSummary,
  LyricLine,
  Track,
  VideoCandidate,
} from '../types/music';

export interface CatalogSearchResult {
  tracks: Track[];
  albums: AlbumSummary[];
  artists: ArtistSummary[];
}

const AUDIUS_HOST = 'https://discoveryprovider.audius.co';
const videoMatchCache = new Map<string, VideoCandidate[]>();

function upgradeArtwork(url?: string): string | undefined {
  if (!url) return undefined;
  return url.replace('100x100bb', '600x600bb').replace('60x60bb', '600x600bb');
}

export function detectPastedLinkQuery(input: string): string | null {
  const trimmed = input.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    const u = new URL(trimmed);
    const q = u.searchParams.get('q') || u.searchParams.get('search_query');
    if (q) return q;
    const parts = u.pathname
      .split('/')
      .filter(
        (p) =>
          p &&
          !['track', 'album', 'artist', 'playlist', 'watch', 'intl-en'].includes(
            p.toLowerCase()
          )
      );
    if (parts.length > 0) {
      return decodeURIComponent(parts[parts.length - 1]).replace(/[-_]+/g, ' ');
    }
    return u.hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export async function matchYouTubeVideos(
  artist: string,
  title: string
): Promise<VideoCandidate[]> {
  const cleanTitle = title.replace(/\s*\(feat\..*?\)|\s*\[.*?\]/gi, '').trim();
  const query = `${artist} ${cleanTitle} official audio`.trim();
  const key = query.toLowerCase();
  if (videoMatchCache.has(key)) {
    return videoMatchCache.get(key)!;
  }

  try {
    const res = await fetch(`/api/match-video?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { matches?: VideoCandidate[] };
    const items = Array.isArray(data.matches) ? data.matches : [];
    if (items.length > 0) videoMatchCache.set(key, items);
    return items;
  } catch {
    return [];
  }
}

function mapAudiusTrack(item: Record<string, unknown>): Track | null {
  const id = String(item.id || '');
  const title = String(item.title || '').trim();
  if (!id || !title) return null;
  const user = (item.user as Record<string, unknown>) || {};
  const artist = String(user.name || user.handle || 'Audius Artist');
  const genre = String(item.genre || 'Electronic');
  const artworkObj = item.artwork as Record<string, string> | undefined;
  const artworkUrl =
    artworkObj?.['480x480'] || artworkObj?.['1000x1000'] || artworkObj?.['150x150'];
  const duration = Number(item.duration) || 180;
  const meta = estimateTrackAudioMeta(`${artist}-${title}`, genre);

  return classifyTrack({
    id: `au-${id}`,
    title,
    artist,
    album: 'Audius Open Catalog',
    artworkUrl,
    audioUrl: `${AUDIUS_HOST}/v1/tracks/${encodeURIComponent(id)}/stream?app_name=AlokPlayer`,
    isFullTrack: true,
    duration,
    year: item.release_date ? new Date(String(item.release_date)).getFullYear() : undefined,
    genre,
    ...meta,
    source: 'audius',
    addedAt: Date.now(),
  });
}

export async function fetchAudiusTrending(limit = 16): Promise<Track[]> {
  try {
    const res = await fetch(
      `${AUDIUS_HOST}/v1/tracks/trending?app_name=AlokPlayer&limit=${limit}`
    );
    if (!res.ok) return [];
    const json = await res.json();
    if (!Array.isArray(json?.data)) return [];
    return json.data
      .map((item: Record<string, unknown>) => mapAudiusTrack(item))
      .filter((t: Track | null): t is Track => Boolean(t));
  } catch {
    return [];
  }
}

export async function searchAudiusTracks(query: string, limit = 10): Promise<Track[]> {
  try {
    const res = await fetch(
      `${AUDIUS_HOST}/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=AlokPlayer&limit=${limit}`
    );
    if (!res.ok) return [];
    const json = await res.json();
    if (!Array.isArray(json?.data)) return [];
    return json.data
      .map((item: Record<string, unknown>) => mapAudiusTrack(item))
      .filter((t: Track | null): t is Track => Boolean(t));
  } catch {
    return [];
  }
}

export async function fetchTopCharts(
  country?: string,
  limit = 16
): Promise<Track[]> {
  if (!country) return [];
  try {
    const res = await fetch(
      `/api/top-charts?country=${encodeURIComponent(country)}&limit=${limit}`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: Record<string, unknown>[] };
    const rows = Array.isArray(data?.results) ? data.results : [];
    const out: Track[] = [];
    for (const item of rows) {
      const id = String(item.id || '');
      const title = String(item.name || '').trim();
      const artist = String(item.artistName || '').trim();
      if (!id || !title || !artist) continue;
      const genres = Array.isArray(item.genres)
        ? (item.genres as { name?: string }[])
        : [];
      const genre = genres[0]?.name || 'Music';
      const meta = estimateTrackAudioMeta(`${artist}-${title}`, genre);
      const rawArt = typeof item.artworkUrl100 === 'string' ? item.artworkUrl100 : undefined;
      const artworkUrl = rawArt
        ? rawArt.replace(/\/\d+x\d+bb/, '/600x600bb')
        : undefined;
      const releaseDate = typeof item.releaseDate === 'string' ? item.releaseDate : undefined;
      const year = releaseDate ? new Date(releaseDate).getFullYear() : undefined;
      out.push(
        classifyTrack({
          id: `it-${id}`,
          title,
          artist,
          album: String(item.collectionName || 'Top Chart'),
          artworkUrl,
          isFullTrack: true,
          duration: 210,
          year,
          genre,
          ...meta,
          source: 'catalog',
          addedAt: Date.now(),
          explicit: item.contentAdvisoryRating === 'Explicit',
          externalUrl: typeof item.url === 'string' ? item.url : undefined,
          country: country.toUpperCase(),
        })
      );
    }
    return out;
  } catch {
    return [];
  }
}

export async function searchCatalog(
  query: string,
  limit = 24,
  country?: string
): Promise<CatalogSearchResult> {
  const q = query.trim();
  if (!q) return { tracks: [], albums: [], artists: [] };

  const countryParam = country ? `&country=${encodeURIComponent(country)}` : '';
  const includeAudius = !country; // Keep country-locked recommendations purely regional

  const [songsRes, albumsRes, audiusRes] = await Promise.allSettled([
    fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=${limit}${countryParam}`
    ).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)))),
    fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=album&limit=12${countryParam}`
    ).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)))),
    includeAudius ? searchAudiusTracks(q, 8) : Promise.resolve([]),
  ]);

  const tracks: Track[] = [];
  const artistMap = new Map<string, ArtistSummary>();

  if (songsRes.status === 'fulfilled' && Array.isArray(songsRes.value?.results)) {
    for (const item of songsRes.value.results) {
      if (!item.trackId || !item.trackName) continue;
      const genre = item.primaryGenreName || 'Music';
      const meta = estimateTrackAudioMeta(`${item.artistName}-${item.trackName}`, genre);
      const art = upgradeArtwork(item.artworkUrl100);
      const year = item.releaseDate ? new Date(item.releaseDate).getFullYear() : undefined;

      tracks.push(
        classifyTrack({
          id: `it-${item.trackId}`,
          title: item.trackName,
          artist: item.artistName || 'Unknown Artist',
          album: item.collectionName || 'Single',
          artworkUrl: art,
          audioUrl: item.previewUrl || undefined,
          isFullTrack: true, // Plays full via YouTube match when Full Track mode is enabled
          duration: item.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : 180,
          year,
          genre,
          ...meta,
          source: 'catalog',
          addedAt: Date.now(),
          explicit: item.trackExplicitness === 'explicit',
          externalUrl: item.trackViewUrl,
          country: country ? country.toUpperCase() : undefined,
        })
      );

      const aId = `ar-${item.artistId || item.artistName}`;
      if (!artistMap.has(aId) && item.artistName) {
        artistMap.set(aId, {
          id: aId,
          name: item.artistName,
          genre,
          artworkUrl: art,
          followedAt: 0,
        });
      }
    }
  }

  // Append full-length Audius open-catalog matches
  if (audiusRes.status === 'fulfilled' && audiusRes.value.length > 0) {
    tracks.push(...audiusRes.value.slice(0, 6));
  }

  const albums: AlbumSummary[] = [];
  if (albumsRes.status === 'fulfilled' && Array.isArray(albumsRes.value?.results)) {
    for (const item of albumsRes.value.results) {
      if (!item.collectionId || !item.collectionName) continue;
      albums.push({
        id: `al-${item.collectionId}`,
        title: item.collectionName,
        artist: item.artistName || 'Unknown Artist',
        artworkUrl: upgradeArtwork(item.artworkUrl100),
        year: item.releaseDate ? new Date(item.releaseDate).getFullYear() : undefined,
        genre: item.primaryGenreName,
        trackCount: item.trackCount,
        savedAt: 0,
      });
    }
  }

  return {
    tracks,
    albums,
    artists: Array.from(artistMap.values()).slice(0, 12),
  };
}

export async function fetchMediaShows(
  query: string,
  kind: 'podcast' | 'audiobook',
  limit = 12,
  country?: string
): Promise<AlbumSummary[]> {
  try {
    const entity = kind === 'podcast' ? 'podcast' : 'audiobook';
    const countryParam = country ? `&country=${encodeURIComponent(country)}` : '';
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=${entity}&limit=${limit}${countryParam}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data?.results)) return [];
    return data.results
      .filter((item: Record<string, unknown>) => item.collectionName || item.trackName)
      .map((item: Record<string, unknown>, idx: number) => ({
        id: `${kind === 'podcast' ? 'pod' : 'bk'}-${item.collectionId || item.trackId || idx}`,
        title: String(item.collectionName || item.trackName),
        artist: String(item.artistName || (kind === 'podcast' ? 'Podcast' : 'Author')),
        artworkUrl: upgradeArtwork(String(item.artworkUrl600 || item.artworkUrl100 || '')),
        year: item.releaseDate ? new Date(String(item.releaseDate)).getFullYear() : undefined,
        genre: String(item.primaryGenreName || (kind === 'podcast' ? 'Podcast' : 'Audiobook')),
        trackCount: Number(item.trackCount) || undefined,
        savedAt: 0,
      }));
  } catch {
    return [];
  }
}

export async function searchByLyricLine(
  lyricSnippet: string
): Promise<{ title: string; artist: string; album: string; excerpt: string; duration: number }[]> {
  const q = lyricSnippet.trim();
  if (q.length < 3) return [];
  try {
    const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`);
    if (!res.ok) return [];
    const rows = await res.json();
    if (!Array.isArray(rows)) return [];
    const needle = q.toLowerCase();
    return rows.slice(0, 12).map((r: Record<string, unknown>) => {
      const plain = String(r.plainLyrics || r.syncedLyrics || '');
      const matchLine =
        plain
          .split(/\r?\n/)
          .find((l) => l.toLowerCase().includes(needle))
          ?.replace(/\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]/g, '')
          .trim() || plain.split(/\r?\n/)[0]?.slice(0, 80) || '';
      return {
        title: String(r.trackName || r.name || 'Unknown Track'),
        artist: String(r.artistName || 'Unknown Artist'),
        album: String(r.albumName || ''),
        excerpt: matchLine,
        duration: Number(r.duration) || 180,
      };
    });
  } catch {
    return [];
  }
}

export async function fetchRadioStations(
  query = '',
  tag = '',
  limit = 24,
  country = ''
): Promise<Track[]> {
  const buildParams = (useCountry: boolean, useTag: boolean) => {
    const params = new URLSearchParams({
      limit: String(limit),
      hidebroken: 'true',
      order: 'clickcount',
      reverse: 'true',
    });
    if (query.trim()) params.set('name', query.trim());
    if (useTag && tag.trim() && tag !== 'All') params.set('tag', tag.trim().toLowerCase());
    if (useCountry && country.trim()) params.set('country', country.trim());
    return params;
  };

  const attempts = country.trim()
    ? [
        buildParams(true, true),
        buildParams(true, false),
        buildParams(false, true),
      ]
    : [buildParams(false, true)];

  let lastErr: unknown = null;
  for (const params of attempts) {
    const endpoints = [
      `https://de1.api.radio-browser.info/json/stations/search?${params.toString()}`,
      `https://at1.api.radio-browser.info/json/stations/search?${params.toString()}`,
    ];
    for (const url of endpoints) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const rows = await res.json();
        if (!Array.isArray(rows) || rows.length === 0) continue;

        const mapped = rows
          .filter(
            (s) => s.url_resolved && /^https?:\/\//i.test(s.url_resolved) && s.name?.trim()
          )
          .map((s) => {
            const primaryTag = (s.tags || '').split(',')[0]?.trim() || 'Live Radio';
            const meta = estimateTrackAudioMeta(s.stationuuid || s.name, primaryTag);
            return {
              id: `rd-${s.stationuuid}`,
              title: s.name.trim(),
              artist: s.country || s.language || 'Global Broadcast',
              album: 'Internet Radio',
              artworkUrl: s.favicon && /^https:\/\//i.test(s.favicon) ? s.favicon : undefined,
              audioUrl: s.url_resolved,
              duration: 0,
              genre: primaryTag.charAt(0).toUpperCase() + primaryTag.slice(1),
              ...meta,
              source: 'radio' as const,
              addedAt: Date.now(),
              isLiveStream: true,
              isFullTrack: true,
              country: s.country || undefined,
              bitrate: typeof s.bitrate === 'number' && s.bitrate > 0 ? s.bitrate : undefined,
            };
          });
        if (mapped.length > 0) return mapped;
      } catch (err) {
        lastErr = err;
      }
    }
  }
  if (lastErr) throw lastErr;
  return [];
}

export interface LyricsPayload {
  synced: LyricLine[];
  plain: string;
  instrumental: boolean;
  source: string;
}

export function parseLrc(lrcText: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const regex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;
  for (const rawLine of lrcText.split(/\r?\n/)) {
    const timestamps: number[] = [];
    let match: RegExpExecArray | null;
    regex.lastIndex = 0;
    while ((match = regex.exec(rawLine)) !== null) {
      const mins = parseInt(match[1], 10);
      const secs = parseInt(match[2], 10);
      const frac = match[3] ? parseInt(match[3].padEnd(3, '0'), 10) / 1000 : 0;
      timestamps.push(mins * 60 + secs + frac);
    }
    const text = rawLine.replace(/\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]/g, '').trim();
    if (timestamps.length > 0 && text) {
      for (const time of timestamps) {
        lines.push({ time, text });
      }
    }
  }
  return lines.sort((a, b) => a.time - b.time);
}

export function formatLrc(lines: LyricLine[]): string {
  return lines
    .map((line) => {
      const mins = Math.floor(line.time / 60);
      const secs = Math.floor(line.time % 60);
      const ms = Math.floor((line.time % 1) * 100);
      return `[${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}] ${line.text}`;
    })
    .join('\n');
}

export async function fetchLyrics(
  artist: string,
  title: string,
  duration?: number
): Promise<LyricsPayload | null> {
  const cleanTitle = title
    .replace(/\s*\(feat\..*?\)|\s*\[.*?\]|\s*-\s*remaster.*$/gi, '')
    .trim();
  const cleanArtist = artist.split(/,|&|\bfeat\b/i)[0].trim();

  // Attempt 1: exact LRCLIB get
  const params = new URLSearchParams({
    artist_name: cleanArtist,
    track_name: cleanTitle,
  });
  if (duration && duration > 45 && duration < 900) {
    params.set('duration', String(Math.round(duration)));
  }

  try {
    const res = await fetch(`https://lrclib.net/api/get?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      if (data.syncedLyrics || data.plainLyrics || data.instrumental) {
        return {
          synced: data.syncedLyrics ? parseLrc(data.syncedLyrics) : [],
          plain: data.plainLyrics || '',
          instrumental: Boolean(data.instrumental),
          source: 'LRCLIB',
        };
      }
    }
  } catch {
    // proceed to search fallback
  }

  // Attempt 2: search by artist + title, then title alone
  const queries = [`${cleanArtist} ${cleanTitle}`, cleanTitle];
  for (const q of queries) {
    if (!q.trim()) continue;
    try {
      const searchRes = await fetch(
        `https://lrclib.net/api/search?q=${encodeURIComponent(q)}`
      );
      if (!searchRes.ok) continue;
      const list = await searchRes.json();
      if (Array.isArray(list) && list.length > 0) {
        const best = list.find((item) => item.syncedLyrics) || list[0];
        return {
          synced: best.syncedLyrics ? parseLrc(best.syncedLyrics) : [],
          plain: best.plainLyrics || '',
          instrumental: Boolean(best.instrumental),
          source: 'LRCLIB',
        };
      }
    } catch {
      // continue
    }
  }

  return null;
}
