import { GoogleGenAI } from '@google/genai';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  SEED_COLLABORATIVE_CLUSTERS,
  VERIFIED_CATALOG,
  type ListenerCluster,
} from './src/data/verifiedCatalog.ts';
import {
  clearRecommendationCache,
  DEFAULT_RECOMMENDATION_WEIGHTS,
  generateRecommendations,
  getRecommendationCacheStats,
  normalizeWeights,
} from './src/services/recommendationEngine.ts';
import { classifyTrack } from './src/services/songIntelligence.ts';
import type {
  RecommendationMode,
  RecommendationWeights,
  SongMood,
  Track,
} from './src/types/music.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '2mb' }));
const PORT = Number(process.env.PORT) || 3000;

// In-memory recommendation engine runtime state
let activeWeights: RecommendationWeights = { ...DEFAULT_RECOMMENDATION_WEIGHTS };
const collaborativeClusters: ListenerCluster[] = SEED_COLLABORATIVE_CLUSTERS.map((c) => ({
  ...c,
  likedTrackIds: [...c.likedTrackIds],
}));
const recommendationLogs: Array<Record<string, unknown>> = [];
const feedbackLog: Array<Record<string, unknown>> = [];

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getGeminiErrorStatus(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Please check your API key in Settings > Secrets and try again.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI quota reached for now. Please try again shortly or upgrade in Settings > Secrets.',
    };
  }
  return {
    status: 502,
    message: 'AI service is temporarily unavailable. Please try again.',
  };
}

interface VideoMatch {
  videoId: string;
  title: string;
}

interface JamTrack {
  id: string;
  title: string;
  artist: string;
  artworkUrl?: string;
  addedBy: string;
  addedAt: number;
}

interface JamRoom {
  id: string;
  name: string;
  host: string;
  participants: string[];
  tracks: JamTrack[];
  updatedAt: number;
}

const jamRooms = new Map<string, JamRoom>();

const matchCache = new Map<string, { ts: number; items: VideoMatch[] }>();
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

function extractYouTubeMatches(html: string): VideoMatch[] {
  const results: VideoMatch[] = [];
  const seen = new Set<string>();

  const blockRegex =
    /"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})".*?"title":\{"runs":\[\{"text":"((?:\\.|[^"\\])*)"/g;
  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(html)) !== null && results.length < 6) {
    const videoId = match[1];
    if (seen.has(videoId)) continue;
    seen.add(videoId);
    let title = match[2];
    try {
      title = JSON.parse(`"${title}"`);
    } catch {
      // keep raw
    }
    results.push({ videoId, title });
  }

  if (results.length === 0) {
    const idRegex = /"videoId":"([a-zA-Z0-9_-]{11})"/g;
    while ((match = idRegex.exec(html)) !== null && results.length < 5) {
      const videoId = match[1];
      if (seen.has(videoId)) continue;
      seen.add(videoId);
      results.push({ videoId, title: 'Matched track' });
    }
  }

  return results;
}

const chartCache = new Map<string, { ts: number; items: Record<string, unknown>[] }>();
const CHART_TTL_MS = 1000 * 60 * 60; // 1 hour
const SUPPORTED_COUNTRIES = new Set(['in', 'us', 'gb', 'pk', 'jp', 'kr', 'tr', 'de']);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/region', (req, res) => {
  const headerCountry = String(
    req.headers['cf-ipcountry'] ||
      req.headers['x-appengine-country'] ||
      req.headers['x-vercel-ip-country'] ||
      req.headers['x-country-code'] ||
      ''
  )
    .trim()
    .toLowerCase();

  if (SUPPORTED_COUNTRIES.has(headerCountry)) {
    res.json({ region: headerCountry, source: 'header' });
    return;
  }

  const acceptLang = String(req.headers['accept-language'] || '').toLowerCase();
  if (
    acceptLang.includes('-in') ||
    /\b(hi|pa|ta|te|mr|gu|kn|ml)\b/.test(acceptLang)
  ) {
    res.json({ region: 'in', source: 'language' });
    return;
  }
  if (acceptLang.includes('-pk') || /\bur\b/.test(acceptLang)) {
    res.json({ region: 'pk', source: 'language' });
    return;
  }
  if (acceptLang.includes('-jp') || /\bja\b/.test(acceptLang)) {
    res.json({ region: 'jp', source: 'language' });
    return;
  }
  if (acceptLang.includes('-kr') || /\bko\b/.test(acceptLang)) {
    res.json({ region: 'kr', source: 'language' });
    return;
  }
  if (acceptLang.includes('-tr') || /\btr\b/.test(acceptLang)) {
    res.json({ region: 'tr', source: 'language' });
    return;
  }
  if (acceptLang.includes('-de') || /\bde\b/.test(acceptLang)) {
    res.json({ region: 'de', source: 'language' });
    return;
  }
  if (acceptLang.includes('-gb')) {
    res.json({ region: 'gb', source: 'language' });
    return;
  }
  res.json({ region: null, source: 'unknown' });
});

app.get('/api/top-charts', async (req, res) => {
  const rawCountry = typeof req.query.country === 'string' ? req.query.country.trim().toLowerCase() : 'in';
  const country = /^[a-z]{2}$/.test(rawCountry) ? rawCountry : 'in';
  const rawLimit = Number(req.query.limit) || 16;
  const limit = Math.max(4, Math.min(30, Math.round(rawLimit)));

  const cacheKey = `${country}:${limit}`;
  const cached = chartCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CHART_TTL_MS) {
    res.json({ country, results: cached.items });
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const rssUrl = `https://rss.applemarketingtools.com/api/v2/${country}/music/most-played/${limit}/songs.json`;
    const response = await fetch(rssUrl, { signal: controller.signal });
    clearTimeout(timer);

    if (response.ok) {
      const json = (await response.json()) as {
        feed?: { results?: Record<string, unknown>[] };
      };
      const results = Array.isArray(json?.feed?.results) ? json.feed!.results! : [];
      if (results.length > 0) {
        chartCache.set(cacheKey, { ts: Date.now(), items: results });
        res.json({ country, results });
        return;
      }
    }
  } catch {
    // fall through to empty so client uses regional iTunes search fallback
  }

  res.status(502).json({ error: 'Top charts unavailable for this region right now.' });
});

app.get('/api/match-video', async (req, res) => {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!rawQuery || rawQuery.length > 200) {
    res.status(400).json({ error: 'Missing or invalid query parameter.' });
    return;
  }

  const normalizedKey = rawQuery.toLowerCase();
  const cached = matchCache.get(normalizedKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    res.json({ matches: cached.items });
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(rawQuery)}`;
    const response = await fetch(ytUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    clearTimeout(timer);

    if (!response.ok) {
      res.status(502).json({ error: 'Upstream video lookup failed.' });
      return;
    }

    const html = await response.text();
    const matches = extractYouTubeMatches(html);
    if (matches.length > 0) {
      matchCache.set(normalizedKey, { ts: Date.now(), items: matches });
    }
    res.json({ matches });
  } catch {
    res.status(502).json({ error: 'Video lookup timed out or is unavailable.' });
  }
});

// AI Playlist Generator (Interactions API + gemini-helium)
app.post('/api/ai/playlist', async (req, res) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  const regionName = typeof req.body?.regionName === 'string' ? req.body.regionName.trim() : '';
  const regionLanguages =
    typeof req.body?.regionLanguages === 'string' ? req.body.regionLanguages.trim() : '';
  if (!prompt || prompt.length > 400) {
    res.status(400).json({ error: 'Please describe the playlist you want to create.' });
    return;
  }
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({ error: 'AI service key is not configured in Settings > Secrets.' });
    return;
  }

  const regionDirective =
    regionName && regionName.toLowerCase() !== 'global'
      ? ` STRICT REGION RULE: The listener's region is ${regionName}. Every recommended song MUST be from ${regionName} or popular on ${regionName} charts (${regionLanguages || regionName}), unless the prompt explicitly asks for another country, foreign language, or specific foreign artist. Do NOT mix in random US/UK/Western songs for generic mood, study, morning, night, party, sad, love, gym, or travel prompts.`
      : '';

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Create a music playlist matching this request: "${prompt}".${regionDirective} Pick 8 real, widely available songs.`,
      system_instruction:
        'You are a regional music curator for a Spotify-style streaming app. Strictly follow the listener region unless they explicitly name a foreign country, language, or foreign artist. Return only structured JSON matching the requested schema.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Short catchy playlist title (2-5 words).' },
            description: { type: 'string', description: 'One short sentence describing the vibe.' },
            tracks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  artist: { type: 'string' },
                  reason: { type: 'string' },
                },
                required: ['title', 'artist'],
              },
            },
          },
          required: ['title', 'description', 'tracks'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    res.json(JSON.parse(raw));
  } catch (err) {
    const mapped = getGeminiErrorStatus(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// AI DJ Session Endpoint (Interactions API + gemini-helium)
app.post('/api/ai/dj', async (req, res) => {
  const moodPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  const regionName = typeof req.body?.regionName === 'string' ? req.body.regionName.trim() : '';
  const regionLanguages =
    typeof req.body?.regionLanguages === 'string' ? req.body.regionLanguages.trim() : '';
  const history = Array.isArray(req.body?.history)
    ? req.body.history.slice(0, 12).map((h: unknown) => String(h)).join(', ')
    : '';
  const favoriteGenres = Array.isArray(req.body?.genres)
    ? req.body.genres.slice(0, 8).map((g: unknown) => String(g)).join(', ')
    : '';

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({ error: 'AI service key is not configured in Settings > Secrets.' });
    return;
  }

  const regionDirective =
    regionName && regionName.toLowerCase() !== 'global'
      ? `STRICT REGION RULE: Listener region is ${regionName}. Every recommended song MUST be from ${regionName} or popular on ${regionName} charts (${regionLanguages || regionName}), unless the listener's current request explicitly names another country, foreign language, or specific foreign artist. Ignore any stray foreign songs in history when selecting recommendations.`
      : '';

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        moodPrompt
          ? `Listener request: "${moodPrompt}".`
          : `Start a fresh personalized DJ session for ${regionName || 'the listener'}.`,
        regionDirective,
        history ? `Recently played: ${history}.` : `Listener is new — pick a popular feel-good mix from ${regionName || 'their region'}.`,
        favoriteGenres ? `Genres: ${favoriteGenres}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
      system_instruction:
        'You are Alok AI DJ — warm, concise, knowledgeable regional music host. Strictly respect the listener region unless they explicitly request another country, language, or foreign artist. Write a crisp 2-sentence spoken intro introducing the vibe and one regional artist, then list 6 real playable songs.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            sessionTitle: { type: 'string' },
            intro: { type: 'string' },
            artistSpotlight: { type: 'string' },
            tracks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  artist: { type: 'string' },
                },
                required: ['title', 'artist'],
              },
            },
          },
          required: ['sessionTitle', 'intro', 'tracks'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    res.json(JSON.parse(raw));
  } catch (err) {
    const mapped = getGeminiErrorStatus(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// SongDNA Endpoint (Credits, producers, inspirations)
app.post('/api/ai/song-dna', async (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const artist = typeof req.body?.artist === 'string' ? req.body.artist.trim() : '';
  if (!title || !artist) {
    res.status(400).json({ error: 'Track title and artist are required.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({ error: 'AI service key is not configured in Settings > Secrets.' });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Provide SongDNA credits and musical context for "${title}" by ${artist}. Be accurate and concise; if a specific credit is uncertain, say "Not publicly listed".`,
      system_instruction: 'Return concise factual music metadata matching the JSON schema.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            story: { type: 'string' },
            songwriters: { type: 'array', items: { type: 'string' } },
            producers: { type: 'array', items: { type: 'string' } },
            influences: { type: 'array', items: { type: 'string' } },
            moodTags: { type: 'array', items: { type: 'string' } },
            releaseContext: { type: 'string' },
          },
          required: ['story', 'songwriters', 'producers', 'influences', 'moodTags'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{}';
    res.json(JSON.parse(raw));
  } catch (err) {
    const mapped = getGeminiErrorStatus(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Real-time Jam Room Endpoints (in-memory session sync via shareable room ID)
app.post('/api/jam', (req, res) => {
  const host = (typeof req.body?.host === 'string' && req.body.host.trim().slice(0, 40)) || 'Host';
  const name = (typeof req.body?.name === 'string' && req.body.name.trim().slice(0, 60)) || `${host}'s Jam`;
  const id = Math.random().toString(36).slice(2, 8).toUpperCase();
  const room: JamRoom = {
    id,
    name,
    host,
    participants: [host],
    tracks: [],
    updatedAt: Date.now(),
  };
  jamRooms.set(id, room);
  res.json(room);
});

app.get('/api/jam/:id', (req, res) => {
  const room = jamRooms.get(String(req.params.id).toUpperCase());
  if (!room) {
    res.status(404).json({ error: 'Jam room not found or expired.' });
    return;
  }
  res.json(room);
});

app.post('/api/jam/:id/join', (req, res) => {
  const room = jamRooms.get(String(req.params.id).toUpperCase());
  if (!room) {
    res.status(404).json({ error: 'Jam room not found.' });
    return;
  }
  const member = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 40) : '';
  if (member && !room.participants.includes(member)) {
    room.participants.push(member);
    room.updatedAt = Date.now();
  }
  res.json(room);
});

app.post('/api/jam/:id/tracks', (req, res) => {
  const room = jamRooms.get(String(req.params.id).toUpperCase());
  if (!room) {
    res.status(404).json({ error: 'Jam room not found.' });
    return;
  }
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const artist = typeof req.body?.artist === 'string' ? req.body.artist.trim() : '';
  const addedBy = (typeof req.body?.addedBy === 'string' && req.body.addedBy.trim()) || 'Guest';
  const id = typeof req.body?.id === 'string' ? req.body.id : `jm-${Date.now()}`;
  const artworkUrl = typeof req.body?.artworkUrl === 'string' ? req.body.artworkUrl : undefined;
  if (!title || !artist) {
    res.status(400).json({ error: 'Track title and artist are required.' });
    return;
  }
  room.tracks.push({ id, title, artist, artworkUrl, addedBy, addedAt: Date.now() });
  room.updatedAt = Date.now();
  res.json(room);
});

// ---- Hybrid Recommendation Engine API ----
app.get('/api/catalog/verified', (req, res) => {
  const language = typeof req.query.language === 'string' ? req.query.language.trim().toLowerCase() : '';
  const genre = typeof req.query.genre === 'string' ? req.query.genre.trim().toLowerCase() : '';
  const mood = typeof req.query.mood === 'string' ? req.query.mood.trim().toLowerCase() : '';

  const tracks = VERIFIED_CATALOG.filter((tr) => {
    if (language && tr.language !== language) return false;
    if (genre && !(tr.genre || '').toLowerCase().includes(genre)) return false;
    if (mood && tr.mood !== mood) return false;
    return true;
  });

  res.json({ count: tracks.length, tracks });
});

app.get('/api/recommend/weights', (_req, res) => {
  res.json({ weights: activeWeights });
});

app.post('/api/recommend/weights', (req, res) => {
  const next = normalizeWeights(req.body?.weights || req.body);
  activeWeights = next;
  clearRecommendationCache();
  res.json({ weights: activeWeights });
});

app.post('/api/recommend/feedback', (req, res) => {
  const type = typeof req.body?.type === 'string' ? req.body.type.trim() : '';
  const track = req.body?.track as Track | undefined;
  const validTypes = new Set(['play', 'complete', 'skip', 'like', 'unlike', 'playlist_add', 'repeat', 'hide']);
  if (!validTypes.has(type) || !track?.id) {
    res.status(400).json({ error: 'Valid feedback type and track are required.' });
    return;
  }

  const classified = classifyTrack(track);
  feedbackLog.unshift({
    type,
    trackId: classified.id,
    title: classified.title,
    language: classified.language,
    genre: classified.genre,
    mood: classified.mood,
    playedSeconds: Number(req.body?.playedSeconds) || 0,
    seedLanguage: typeof req.body?.seedLanguage === 'string' ? req.body.seedLanguage : undefined,
    timestamp: Date.now(),
  });
  if (feedbackLog.length > 200) feedbackLog.length = 200;

  // Update dynamic collaborative cluster graph for positive interactions
  if ((type === 'like' || type === 'complete' || type === 'playlist_add') && classified.language && classified.language !== 'unknown') {
    const cluster = collaborativeClusters.find((c) => c.dominantLanguages.includes(classified.language!));
    if (cluster && !cluster.likedTrackIds.includes(classified.id)) {
      cluster.likedTrackIds.push(classified.id);
    }
  }

  // Invalidate recommendation cache immediately so continuous learning takes effect
  clearRecommendationCache();
  res.json({ ok: true, cacheStats: getRecommendationCacheStats() });
});

app.get('/api/recommend/debug', (_req, res) => {
  res.json({
    weights: activeWeights,
    cacheStats: getRecommendationCacheStats(),
    recentDecisions: recommendationLogs.slice(0, 30),
    recentFeedback: feedbackLog.slice(0, 30),
    verifiedCatalogCount: VERIFIED_CATALOG.length,
    clusters: collaborativeClusters.map((c) => ({
      id: c.id,
      label: c.label,
      dominantLanguages: c.dominantLanguages,
      trackCount: c.likedTrackIds.length,
    })),
  });
});

app.post('/api/recommend', (req, res) => {
  try {
    const allowedModes = new Set<RecommendationMode>([
      'similar',
      'autoplay',
      'discover_weekly',
      'daily_mix',
      'made_for_you',
      'trending_for_you',
      'mood',
    ]);
    const rawMode = typeof req.body?.mode === 'string' ? req.body.mode : 'made_for_you';
    const mode: RecommendationMode = allowedModes.has(rawMode as RecommendationMode)
      ? (rawMode as RecommendationMode)
      : 'made_for_you';

    const seedTrack = req.body?.seedTrack && typeof req.body.seedTrack === 'object'
      ? (req.body.seedTrack as Track)
      : null;

    // Merge verified catalog with any client-provided live catalog candidates
    const clientCandidates = Array.isArray(req.body?.candidates)
      ? (req.body.candidates as Track[]).filter((t) => t && t.id && t.title)
      : [];

    const mergedMap = new Map<string, Track>();
    for (const tr of VERIFIED_CATALOG) mergedMap.set(tr.id, tr);
    for (const tr of clientCandidates) {
      if (!mergedMap.has(tr.id)) mergedMap.set(tr.id, tr);
    }

    const output = generateRecommendations({
      mode,
      candidates: Array.from(mergedMap.values()),
      seedTrack,
      mood: typeof req.body?.mood === 'string' ? (req.body.mood as SongMood) : undefined,
      region: typeof req.body?.region === 'string' ? req.body.region : 'in',
      history: Array.isArray(req.body?.history) ? req.body.history : [],
      skipEvents: Array.isArray(req.body?.skipEvents) ? req.body.skipEvents : [],
      likedIds: Array.isArray(req.body?.likedIds) ? req.body.likedIds : [],
      playlistTrackIds: Array.isArray(req.body?.playlistTrackIds) ? req.body.playlistTrackIds : [],
      followedArtists: Array.isArray(req.body?.followedArtists) ? req.body.followedArtists : [],
      hiddenTrackIds: Array.isArray(req.body?.hiddenTrackIds) ? req.body.hiddenTrackIds : [],
      excludedTasteTrackIds: Array.isArray(req.body?.excludedTasteTrackIds)
        ? req.body.excludedTasteTrackIds
        : [],
      playCounts:
        req.body?.playCounts && typeof req.body.playCounts === 'object' ? req.body.playCounts : {},
      onboarding:
        req.body?.onboarding && typeof req.body.onboarding === 'object'
          ? req.body.onboarding
          : undefined,
      weights: req.body?.weights || activeWeights,
      clusters: collaborativeClusters,
      limit: Number(req.body?.limit) || 12,
    });

    recommendationLogs.unshift({
      ...output.debugLog,
      cacheHit: output.cacheHit,
      latencyMs: output.latencyMs,
      topTracks: output.items.slice(0, 5).map((i) => ({
        title: i.track.title,
        artist: i.track.artist,
        language: i.track.language,
        score: i.score,
        reason: i.reason,
      })),
    });
    if (recommendationLogs.length > 50) recommendationLogs.length = 50;

    res.json(output);
  } catch (err) {
    console.error('[recommend] error:', err);
    res.status(500).json({ error: 'Recommendation engine error.' });
  }
});


function start() {
  const isProd = process.env.NODE_ENV === 'production' || process.env.PORT !== undefined;

  if (!isProd) {
    import('vite').then(async ({ createServer: createViteServer }) => {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Alok server listening on http://0.0.0.0:${PORT}`);
  });
}

start();
