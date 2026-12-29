import { SEED_COLLABORATIVE_CLUSTERS, type ListenerCluster } from '../data/verifiedCatalog';
import type {
  OnboardingPreferences,
  PlayEvent,
  RecommendationItem,
  RecommendationMode,
  RecommendationScoreBreakdown,
  RecommendationWeights,
  SkipEvent,
  SongLanguage,
  SongMood,
  Track,
} from '../types/music';
import {
  areSameSongOrVersion,
  classifyTrack,
  detectTitleOnlyCollision,
  genreCompatibilityScore,
  getCanonicalTrackKey,
  getGenreFamily,
  languageCompatibilityScore,
  moodCompatibilityScore,
  normalizeArtistKey,
} from './songIntelligence';

export const DEFAULT_RECOMMENDATION_WEIGHTS: RecommendationWeights = {
  musicalSimilarity: 0.30,
  languageCompatibility: 0.20,
  genreCompatibility: 0.15,
  userPreferences: 0.15,
  moodEnergy: 0.10,
  artistDiscovery: 0.10,
};

export function normalizeWeights(input?: Partial<RecommendationWeights>): RecommendationWeights {
  const merged: RecommendationWeights = {
    musicalSimilarity: Math.max(0, input?.musicalSimilarity ?? DEFAULT_RECOMMENDATION_WEIGHTS.musicalSimilarity),
    languageCompatibility: Math.max(0, input?.languageCompatibility ?? DEFAULT_RECOMMENDATION_WEIGHTS.languageCompatibility),
    genreCompatibility: Math.max(0, input?.genreCompatibility ?? DEFAULT_RECOMMENDATION_WEIGHTS.genreCompatibility),
    userPreferences: Math.max(0, input?.userPreferences ?? DEFAULT_RECOMMENDATION_WEIGHTS.userPreferences),
    moodEnergy: Math.max(0, input?.moodEnergy ?? DEFAULT_RECOMMENDATION_WEIGHTS.moodEnergy),
    artistDiscovery: Math.max(0, input?.artistDiscovery ?? DEFAULT_RECOMMENDATION_WEIGHTS.artistDiscovery),
  };
  const sum =
    merged.musicalSimilarity +
    merged.languageCompatibility +
    merged.genreCompatibility +
    merged.userPreferences +
    merged.moodEnergy +
    merged.artistDiscovery;
  if (sum <= 0) return { ...DEFAULT_RECOMMENDATION_WEIGHTS };
  return {
    musicalSimilarity: Number((merged.musicalSimilarity / sum).toFixed(4)),
    languageCompatibility: Number((merged.languageCompatibility / sum).toFixed(4)),
    genreCompatibility: Number((merged.genreCompatibility / sum).toFixed(4)),
    userPreferences: Number((merged.userPreferences / sum).toFixed(4)),
    moodEnergy: Number((merged.moodEnergy / sum).toFixed(4)),
    artistDiscovery: Number((merged.artistDiscovery / sum).toFixed(4)),
  };
}

export interface UserTasteProfile {
  totalInteractions: number;
  confidence: number; // 0..1 Bayesian confidence (prevents overfitting on 1-2 plays)
  isColdStart: boolean;
  isMultilingual: boolean;
  languageWeights: Record<string, number>; // normalized 0..1
  languageCounts: Record<string, number>;
  genreWeights: Record<string, number>;
  genreFamilyWeights: Record<string, number>;
  moodWeights: Record<string, number>;
  artistWeights: Record<string, number>;
  skippedTrackCounts: Record<string, number>;
  skippedArtistCounts: Record<string, number>;
  skippedLanguageCounts: Record<string, number>;
  skippedGenreCounts: Record<string, number>;
  skipAfterSeedLanguage: Record<string, number>; // key: `${seedLang}->${skippedLang}`
  preferredBpmRange: { min: number; max: number; mean: number } | null;
  preferredEnergyMean: number | null;
  likedSet: Set<string>;
  playlistTrackSet: Set<string>;
  recentTrackIds: Set<string>;
}

export interface RecommendInput {
  mode: RecommendationMode;
  candidates: Track[];
  seedTrack?: Track | null;
  mood?: SongMood;
  region?: string;
  history: PlayEvent[];
  skipEvents: SkipEvent[];
  likedIds: string[];
  playlistTrackIds?: string[];
  followedArtists?: string[];
  hiddenTrackIds?: string[];
  excludedTasteTrackIds?: string[];
  playCounts?: Record<string, number>;
  onboarding?: OnboardingPreferences;
  weights?: Partial<RecommendationWeights>;
  clusters?: ListenerCluster[];
  limit?: number;
  nowMs?: number;
}

export interface RecommendationOutput {
  mode: RecommendationMode;
  items: RecommendationItem[];
  profile: Omit<UserTasteProfile, 'likedSet' | 'playlistTrackSet' | 'recentTrackIds'> & {
    topLanguages: string[];
    topGenres: string[];
    topMoods: string[];
    topArtists: string[];
  };
  weights: RecommendationWeights;
  cacheHit: boolean;
  latencyMs: number;
  debugLog: {
    mode: RecommendationMode;
    seedId: string | null;
    seedLanguage: SongLanguage;
    candidateCount: number;
    filteredOut: number;
    returnedCount: number;
    topReason: string;
    timestamp: number;
  };
}

const REGION_DEFAULT_LANGUAGE: Record<string, SongLanguage> = {
  in: 'hindi',
  pk: 'urdu',
  us: 'english',
  gb: 'english',
  jp: 'japanese',
  kr: 'korean',
  tr: 'turkish',
  de: 'german',
};

const RECENCY_HALF_LIFE_MS = 1000 * 60 * 60 * 24 * 21; // 21 days

function recencyDecay(timestamp: number, nowMs: number): number {
  const age = Math.max(0, nowMs - timestamp);
  return Math.pow(0.5, age / RECENCY_HALF_LIFE_MS);
}

function normalizeMap(map: Record<string, number>): Record<string, number> {
  let total = 0;
  for (const v of Object.values(map)) total += Math.max(0, v);
  if (total <= 0) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(map)) {
    if (v > 0) out[k] = Number((v / total).toFixed(4));
  }
  return out;
}

function parseCamelot(code: string): { num: number; letter: 'A' | 'B' } | null {
  const m = code?.match(/^(\d{1,2})([AB])$/);
  if (!m) return null;
  const num = Number(m[1]);
  if (num < 1 || num > 12) return null;
  return { num, letter: m[2] as 'A' | 'B' };
}

function bpmSimilarity(bpmA?: number, bpmB?: number): number | null {
  if (!bpmA || !bpmB || bpmA <= 0 || bpmB <= 0) return null;
  // Compare direct BPM and half/double-time BPM so e.g. 88 <-> 176 feels natural
  const d1 = Math.abs(bpmA - bpmB);
  const d2 = Math.abs(bpmA * 2 - bpmB);
  const d3 = Math.abs(bpmA - bpmB * 2);
  const bestDiff = Math.min(d1, d2, d3);
  if (bestDiff <= 6) return 1.0;
  if (bestDiff >= 45) return 0.05;
  return Number((1 - (bestDiff - 6) / 39).toFixed(3));
}

function harmonicSimilarity(keyA?: string, keyB?: string): number | null {
  const ca = keyA ? parseCamelot(keyA) : null;
  const cb = keyB ? parseCamelot(keyB) : null;
  if (!ca || !cb) return null;
  const raw = Math.abs(ca.num - cb.num);
  const dist = Math.min(raw, 12 - raw);
  if (dist === 0 && ca.letter === cb.letter) return 1.0;
  if (dist === 0) return 0.86;
  if (dist === 1 && ca.letter === cb.letter) return 0.82;
  if (dist <= 2 && ca.letter === cb.letter) return 0.62;
  return Math.max(0.15, 1 - dist * 0.14);
}

/**
 * Computes content-based musical similarity [0..1] using ONLY real/present attributes.
 * Title is NEVER used in musical similarity!
 */
export function computeMusicalSimilarity(seed: Track, candidate: Track): number {
  const parts: { weight: number; score: number }[] = [];

  const bpmSim = bpmSimilarity(seed.bpm, candidate.bpm);
  if (bpmSim !== null) parts.push({ weight: 0.25, score: bpmSim });

  if (typeof seed.energy === 'number' && typeof candidate.energy === 'number') {
    const energyDiff = Math.abs(seed.energy - candidate.energy) / 100;
    parts.push({ weight: 0.25, score: Math.max(0, 1 - energyDiff * 1.4) });
  }

  if (typeof seed.danceability === 'number' && typeof candidate.danceability === 'number') {
    const danceDiff = Math.abs(seed.danceability - candidate.danceability);
    parts.push({ weight: 0.18, score: Math.max(0, 1 - danceDiff * 1.5) });
  }

  if (typeof seed.acousticness === 'number' && typeof candidate.acousticness === 'number') {
    const acDiff = Math.abs(seed.acousticness - candidate.acousticness);
    parts.push({ weight: 0.14, score: Math.max(0, 1 - acDiff * 1.35) });
  }

  const harm = harmonicSimilarity(seed.keyCamelot, candidate.keyCamelot);
  if (harm !== null) parts.push({ weight: 0.08, score: harm });

  if (seed.year && candidate.year) {
    const yearDiff = Math.abs(seed.year - candidate.year);
    const yearScore = yearDiff <= 5 ? 1.0 : yearDiff >= 35 ? 0.25 : 1 - ((yearDiff - 5) / 30) * 0.75;
    parts.push({ weight: 0.05, score: yearScore });
  }

  if (
    seed.vocalType &&
    candidate.vocalType &&
    seed.vocalType !== 'unknown' &&
    candidate.vocalType !== 'unknown'
  ) {
    const vScore =
      seed.vocalType === candidate.vocalType
        ? 1.0
        : seed.vocalType === 'duet' || candidate.vocalType === 'duet'
        ? 0.75
        : seed.vocalType === 'instrumental' || candidate.vocalType === 'instrumental'
        ? 0.15
        : 0.55;
    parts.push({ weight: 0.05, score: vScore });
  }

  if (parts.length === 0) return 0.35;
  let wSum = 0;
  let sSum = 0;
  for (const p of parts) {
    wSum += p.weight;
    sSum += p.weight * p.score;
  }
  return Number((sSum / wSum).toFixed(4));
}

export function buildUserTasteProfile(input: {
  history: PlayEvent[];
  skipEvents: SkipEvent[];
  likedIds: string[];
  playlistTrackIds?: string[];
  followedArtists?: string[];
  excludedTasteTrackIds?: string[];
  candidates: Track[];
  onboarding?: OnboardingPreferences;
  nowMs?: number;
}): UserTasteProfile {
  const nowMs = input.nowMs ?? Date.now();
  const excludedSet = new Set(input.excludedTasteTrackIds || []);
  const likedSet = new Set(input.likedIds);
  const playlistTrackSet = new Set(input.playlistTrackIds || []);
  const trackLookup = new Map<string, Track>();
  for (const tr of input.candidates) trackLookup.set(tr.id, classifyTrack(tr));

  const langRaw: Record<string, number> = {};
  const languageCounts: Record<string, number> = {};
  const genreRaw: Record<string, number> = {};
  const familyRaw: Record<string, number> = {};
  const moodRaw: Record<string, number> = {};
  const artistRaw: Record<string, number> = {};
  const skippedTrackCounts: Record<string, number> = {};
  const skippedArtistCounts: Record<string, number> = {};
  const skippedLanguageCounts: Record<string, number> = {};
  const skippedGenreCounts: Record<string, number> = {};
  const skipAfterSeedLanguage: Record<string, number> = {};

  const bpms: number[] = [];
  const energies: number[] = [];

  // Process listening history with completion ratio & recency decay
  let validHistoryCount = 0;
  for (const ev of input.history) {
    if (excludedSet.has(ev.trackId)) continue;
    const tr = trackLookup.get(ev.trackId);
    const decay = recencyDecay(ev.timestamp, nowMs);
    const dur = ev.duration || tr?.duration || 180;
    const ratio = dur > 0 ? Math.min(1, Math.max(0, ev.listenedSeconds / dur)) : 0.6;
    const isSkip = Boolean(ev.skipped) || (ratio < 0.25 && ev.listenedSeconds < 25);

    const lang = (ev.language && ev.language !== 'unknown' ? ev.language : tr?.language) || 'unknown';
    const genre = (ev.genre && ev.genre !== 'Music' ? ev.genre : tr?.genre) || '';
    const mood = (ev.mood && ev.mood !== 'unknown' ? ev.mood : tr?.mood) || 'unknown';
    const artistKey = normalizeArtistKey(ev.artist || tr?.artist || '');

    if (isSkip) {
      skippedTrackCounts[ev.trackId] = (skippedTrackCounts[ev.trackId] || 0) + 1;
      if (artistKey) skippedArtistCounts[artistKey] = (skippedArtistCounts[artistKey] || 0) + 1;
      if (lang !== 'unknown') skippedLanguageCounts[lang] = (skippedLanguageCounts[lang] || 0) + 1;
      if (genre) skippedGenreCounts[genre.toLowerCase()] = (skippedGenreCounts[genre.toLowerCase()] || 0) + 1;
      continue;
    }

    validHistoryCount += 1;
    // Completion weight: full listen (1.0) > half (0.55) > quick preview (0.3)
    const engage = ratio >= 0.75 || ev.completed ? 1.2 : ratio >= 0.4 ? 0.75 : 0.35;
    const signal = engage * decay;

    if (lang !== 'unknown') {
      langRaw[lang] = (langRaw[lang] || 0) + signal;
      languageCounts[lang] = (languageCounts[lang] || 0) + 1;
    }
    if (genre && genre !== 'Unknown') {
      const gk = genre.toLowerCase();
      genreRaw[gk] = (genreRaw[gk] || 0) + signal;
      const fam = getGenreFamily(gk);
      familyRaw[fam] = (familyRaw[fam] || 0) + signal;
    }
    if (mood !== 'unknown') {
      moodRaw[mood] = (moodRaw[mood] || 0) + signal;
    }
    if (artistKey) {
      artistRaw[artistKey] = (artistRaw[artistKey] || 0) + signal;
    }
    const bpmVal = ev.bpm || tr?.bpm;
    if (bpmVal && bpmVal > 0) bpms.push(bpmVal);
    if (tr && typeof tr.energy === 'number') energies.push(tr.energy);
  }

  // Boost explicitly liked tracks & playlist additions strongly
  for (const id of likedSet) {
    if (excludedSet.has(id)) continue;
    const tr = trackLookup.get(id);
    if (!tr) continue;
    const boost = 2.0;
    if (tr.language && tr.language !== 'unknown') {
      langRaw[tr.language] = (langRaw[tr.language] || 0) + boost;
      languageCounts[tr.language] = (languageCounts[tr.language] || 0) + 1;
    }
    if (tr.genre && tr.genre !== 'Unknown') {
      const gk = tr.genre.toLowerCase();
      genreRaw[gk] = (genreRaw[gk] || 0) + boost;
      familyRaw[getGenreFamily(gk)] = (familyRaw[getGenreFamily(gk)] || 0) + boost;
    }
    if (tr.mood && tr.mood !== 'unknown') {
      moodRaw[tr.mood] = (moodRaw[tr.mood] || 0) + boost;
    }
    const ak = normalizeArtistKey(tr.artist);
    if (ak) artistRaw[ak] = (artistRaw[ak] || 0) + boost;
    if (tr.bpm > 0) bpms.push(tr.bpm);
    if (typeof tr.energy === 'number') energies.push(tr.energy);
  }

  for (const id of playlistTrackSet) {
    if (excludedSet.has(id)) continue;
    const tr = trackLookup.get(id);
    if (!tr) continue;
    const boost = 1.4;
    if (tr.language && tr.language !== 'unknown') {
      langRaw[tr.language] = (langRaw[tr.language] || 0) + boost;
    }
    if (tr.genre && tr.genre !== 'Unknown') {
      genreRaw[tr.genre.toLowerCase()] = (genreRaw[tr.genre.toLowerCase()] || 0) + boost;
      familyRaw[getGenreFamily(tr.genre)] = (familyRaw[getGenreFamily(tr.genre)] || 0) + boost;
    }
    if (tr.mood && tr.mood !== 'unknown') moodRaw[tr.mood] = (moodRaw[tr.mood] || 0) + boost;
  }

  for (const artistName of input.followedArtists || []) {
    const ak = normalizeArtistKey(artistName);
    if (ak) artistRaw[ak] = (artistRaw[ak] || 0) + 2.5;
  }

  // Dedicated skip events (including contextual seedLanguage -> skippedLanguage!)
  for (const sk of input.skipEvents) {
    const decay = recencyDecay(sk.timestamp, nowMs);
    const w = Math.max(0.4, decay);
    skippedTrackCounts[sk.trackId] = (skippedTrackCounts[sk.trackId] || 0) + w;
    const ak = normalizeArtistKey(sk.artist);
    if (ak) skippedArtistCounts[ak] = (skippedArtistCounts[ak] || 0) + w;
    if (sk.language && sk.language !== 'unknown') {
      skippedLanguageCounts[sk.language] = (skippedLanguageCounts[sk.language] || 0) + w;
      if (sk.seedLanguage && sk.seedLanguage !== 'unknown' && sk.seedLanguage !== sk.language) {
        const key = `${sk.seedLanguage}->${sk.language}`;
        skipAfterSeedLanguage[key] = (skipAfterSeedLanguage[key] || 0) + w;
      }
    }
    if (sk.genre && sk.genre !== 'Unknown') {
      skippedGenreCounts[sk.genre.toLowerCase()] = (skippedGenreCounts[sk.genre.toLowerCase()] || 0) + w;
    }
  }

  // Incorporate onboarding preferences (strongest impact during cold start!)
  if (input.onboarding) {
    const obBoost = validHistoryCount < 5 ? 3.0 : 1.0;
    for (const l of input.onboarding.languages || []) {
      if (l !== 'unknown') langRaw[l] = (langRaw[l] || 0) + obBoost;
    }
    for (const g of input.onboarding.genres || []) {
      const gk = g.toLowerCase();
      genreRaw[gk] = (genreRaw[gk] || 0) + obBoost;
      familyRaw[getGenreFamily(gk)] = (familyRaw[getGenreFamily(gk)] || 0) + obBoost;
    }
    for (const m of input.onboarding.moods || []) {
      if (m !== 'unknown') moodRaw[m] = (moodRaw[m] || 0) + obBoost;
    }
  }

  const languageWeights = normalizeMap(langRaw);
  const genreWeights = normalizeMap(genreRaw);
  const genreFamilyWeights = normalizeMap(familyRaw);
  const moodWeights = normalizeMap(moodRaw);
  const artistWeights = normalizeMap(artistRaw);

  const totalInteractions = validHistoryCount + likedSet.size + playlistTrackSet.size;
  // Smooth Bayesian confidence: 1 play = 0.25, 3 plays = 0.50, 9 plays = 0.75, 20 plays = 0.87
  const confidence = Number((totalInteractions / (totalInteractions + 3)).toFixed(3));
  const isColdStart = totalInteractions === 0;

  // Determine whether user genuinely listens to MULTIPLE languages
  // Requires >= 2 languages with >= 2 positive listens and >= 20% weighted share on 2nd language
  const sortedLangs = Object.entries(languageWeights).sort((a, b) => b[1] - a[1]);
  const isMultilingual =
    sortedLangs.length >= 2 &&
    sortedLangs[1][1] >= 0.20 &&
    (languageCounts[sortedLangs[1][0]] || 0) >= 2 &&
    (skippedLanguageCounts[sortedLangs[1][0]] || 0) < (languageCounts[sortedLangs[1][0]] || 0);

  const preferredBpmRange =
    bpms.length > 0
      ? {
          min: Math.max(55, Math.min(...bpms) - 10),
          max: Math.min(200, Math.max(...bpms) + 10),
          mean: Math.round(bpms.reduce((a, b) => a + b, 0) / bpms.length),
        }
      : null;

  const preferredEnergyMean =
    energies.length > 0
      ? Math.round(energies.reduce((a, b) => a + b, 0) / energies.length)
      : null;

  const recentTrackIds = new Set(input.history.slice(0, 8).map((h) => h.trackId));

  return {
    totalInteractions,
    confidence,
    isColdStart,
    isMultilingual,
    languageWeights,
    languageCounts,
    genreWeights,
    genreFamilyWeights,
    moodWeights,
    artistWeights,
    skippedTrackCounts,
    skippedArtistCounts,
    skippedLanguageCounts,
    skippedGenreCounts,
    skipAfterSeedLanguage,
    preferredBpmRange,
    preferredEnergyMean,
    likedSet,
    playlistTrackSet,
    recentTrackIds,
  };
}

/**
 * Collaborative Filtering boost via Jaccard similarity against listener clusters.
 */
function computeCollaborativeScores(
  profile: UserTasteProfile,
  seedTrack: Track | null | undefined,
  clusters: ListenerCluster[]
): Map<string, number> {
  const positiveIds = new Set<string>([
    ...profile.likedSet,
    ...profile.playlistTrackSet,
    ...profile.recentTrackIds,
  ]);
  if (seedTrack) positiveIds.add(seedTrack.id);

  const rawScores = new Map<string, number>();
  if (positiveIds.size === 0) return rawScores;

  for (const cluster of clusters) {
    const cSet = new Set(cluster.likedTrackIds);
    let intersect = 0;
    for (const id of positiveIds) {
      if (cSet.has(id)) intersect += 1;
    }
    if (intersect === 0) continue;
    const union = new Set([...positiveIds, ...cSet]).size;
    const sim = intersect / Math.max(1, union);
    // Slight bonus if cluster's dominant language aligns with seed
    const seedLang = seedTrack?.language;
    const langBonus =
      seedLang && seedLang !== 'unknown' && cluster.dominantLanguages.includes(seedLang)
        ? 1.25
        : seedLang && seedLang !== 'unknown'
        ? 0.4
        : 1.0;

    for (const tid of cluster.likedTrackIds) {
      if (positiveIds.has(tid) && tid !== seedTrack?.id) continue;
      rawScores.set(tid, (rawScores.get(tid) || 0) + sim * langBonus);
    }
  }

  // Normalize to [0..1]
  let maxVal = 0;
  for (const v of rawScores.values()) {
    if (v > maxVal) maxVal = v;
  }
  if (maxVal > 0) {
    for (const [k, v] of rawScores.entries()) {
      rawScores.set(k, Number((v / maxVal).toFixed(4)));
    }
  }
  return rawScores;
}

function buildHumanReason(
  candidate: Track,
  seed: Track | null | undefined,
  breakdown: RecommendationScoreBreakdown,
  mode: RecommendationMode,
  isColdStart: boolean
): string {
  const langLabel =
    candidate.language && candidate.language !== 'unknown'
      ? candidate.language.charAt(0).toUpperCase() + candidate.language.slice(1)
      : '';
  const moodLabel =
    candidate.mood && candidate.mood !== 'unknown' ? candidate.mood : '';

  if (mode === 'mood' && moodLabel) {
    return `${langLabel ? `${langLabel} · ` : ''}${moodLabel.charAt(0).toUpperCase() + moodLabel.slice(1)} vibe match`;
  }
  if (isColdStart) {
    return `Popular ${langLabel || candidate.genre || 'music'} pick to start your taste profile`;
  }
  if (seed) {
    const bits: string[] = [];
    if (langLabel && seed.language === candidate.language) bits.push(`${langLabel} match`);
    if (moodLabel && seed.mood === candidate.mood) bits.push(`${moodLabel} mood`);
    if (breakdown.musicalSimilarity >= 0.72) bits.push(`similar tempo (${candidate.bpm} BPM)`);
    if (breakdown.collaborativeBoost >= 0.45) bits.push('loved by similar listeners');
    if (bits.length > 0) return bits.join(' · ');
  }
  if (breakdown.collaborativeBoost >= 0.5 && mode === 'discover_weekly') {
    return `New ${langLabel || ''} discovery · similar listeners love this`.replace(/\s+/g, ' ').trim();
  }
  if (breakdown.userPreferences >= 0.65) {
    return `Matches your ${langLabel ? `${langLabel} ` : ''}${candidate.genre || 'music'} taste`;
  }
  return `${langLabel || candidate.genre || 'Music'} · ${moodLabel || 'recommended for you'}`;
}

// Simple TTL/LRU cache
interface CacheEntry {
  ts: number;
  output: RecommendationOutput;
}
const recCache = new Map<string, CacheEntry>();
const REC_CACHE_TTL_MS = 1000 * 60 * 5; // 5 minutes
const REC_CACHE_MAX_SIZE = 100;

export function clearRecommendationCache(): void {
  recCache.clear();
}

export function getRecommendationCacheStats(): { size: number; ttlMs: number } {
  return { size: recCache.size, ttlMs: REC_CACHE_TTL_MS };
}

function makeCacheKey(input: RecommendInput, weights: RecommendationWeights): string {
  const histSig = input.history.slice(0, 12).map((h) => `${h.trackId}:${h.completed ? 1 : 0}`).join(',');
  const skipSig = input.skipEvents.slice(0, 12).map((s) => `${s.trackId}:${s.language}`).join(',');
  const likeSig = [...input.likedIds].sort().slice(0, 20).join(',');
  const obSig = JSON.stringify(input.onboarding || {});
  return [
    input.mode,
    input.seedTrack?.id || 'none',
    input.mood || 'any',
    input.region || 'global',
    input.limit || 12,
    input.candidates.length,
    histSig,
    skipSig,
    likeSig,
    obSig,
    JSON.stringify(weights),
  ].join('|');
}

export function generateRecommendations(input: RecommendInput): RecommendationOutput {
  const startMs = Date.now();
  const weights = normalizeWeights(input.weights);
  const limit = Math.max(1, Math.min(100, input.limit ?? 12));
  const nowMs = input.nowMs ?? Date.now();

  const cacheKey = makeCacheKey(input, weights);
  const cached = recCache.get(cacheKey);
  if (cached && nowMs - cached.ts < REC_CACHE_TTL_MS) {
    return {
      ...cached.output,
      cacheHit: true,
      latencyMs: Date.now() - startMs,
    };
  }

  const classifiedSeed = input.seedTrack ? classifyTrack(input.seedTrack) : null;
  const hiddenSet = new Set(input.hiddenTrackIds || []);
  const playCounts = input.playCounts || {};
  const clusters = input.clusters || SEED_COLLABORATIVE_CLUSTERS;

  const classifiedCandidates = input.candidates.map((c) => classifyTrack(c));

  const profile = buildUserTasteProfile({
    history: input.history,
    skipEvents: input.skipEvents,
    likedIds: input.likedIds,
    playlistTrackIds: input.playlistTrackIds,
    followedArtists: input.followedArtists,
    excludedTasteTrackIds: input.excludedTasteTrackIds,
    candidates: classifiedSeed ? [classifiedSeed, ...classifiedCandidates] : classifiedCandidates,
    onboarding: input.onboarding,
    nowMs,
  });

  const collabScores = computeCollaborativeScores(profile, classifiedSeed, clusters);

  // Target language(s) for scoring
  const regionDefaultLang = REGION_DEFAULT_LANGUAGE[(input.region || 'in').toLowerCase()] || 'hindi';
  const sortedUserLangs = Object.entries(profile.languageWeights).sort((a, b) => b[1] - a[1]);
  const primaryUserLang = (sortedUserLangs[0]?.[0] as SongLanguage | undefined) || regionDefaultLang;
  const seedLang =
    classifiedSeed?.language && classifiedSeed.language !== 'unknown'
      ? classifiedSeed.language
      : primaryUserLang;

  const scoredPool: RecommendationItem[] = [];
  let filteredOut = 0;

  for (const cand of classifiedCandidates) {
    if (cand.isLiveStream) {
      filteredOut += 1;
      continue;
    }
    if (hiddenSet.has(cand.id)) {
      filteredOut += 1;
      continue;
    }
    // Never recommend the exact seed track or an alternate version (remix/lo-fi/slowed) of it
    if (classifiedSeed && areSameSongOrVersion(classifiedSeed, cand)) {
      filteredOut += 1;
      continue;
    }

    const candLang = cand.language || 'unknown';
    const candMood = cand.mood || 'unknown';
    const candGenreKey = (cand.genre || '').toLowerCase();
    const candArtistKey = normalizeArtistKey(cand.artist);

    // 1. Musical Similarity (30%)
    let musicalSimilarity = 0.5;
    if (classifiedSeed) {
      musicalSimilarity = computeMusicalSimilarity(classifiedSeed, cand);
    } else if (profile.preferredBpmRange && cand.bpm > 0) {
      const bpmSim = bpmSimilarity(profile.preferredBpmRange.mean, cand.bpm) ?? 0.5;
      const energySim =
        profile.preferredEnergyMean !== null && typeof cand.energy === 'number'
          ? Math.max(0, 1 - Math.abs(profile.preferredEnergyMean - cand.energy) / 100)
          : 0.5;
      musicalSimilarity = Number((bpmSim * 0.5 + energySim * 0.5).toFixed(4));
    }

    // 2. Language Compatibility (20%)
    let languageCompatibility = 0.5;
    if (classifiedSeed) {
      const seedMatch = languageCompatibilityScore(seedLang, candLang);
      const userShare = profile.languageWeights[candLang] || 0;
      // Only let user's secondary language soften mismatch if user is genuinely multilingual
      languageCompatibility =
        profile.isMultilingual && userShare >= 0.2
          ? Math.max(seedMatch, 0.55 + userShare * 0.35)
          : seedMatch;
    } else if (!profile.isColdStart) {
      const userShare = profile.languageWeights[candLang] || 0;
      const bestLangMatch = languageCompatibilityScore(primaryUserLang, candLang);
      languageCompatibility = Math.max(userShare > 0 ? 0.55 + userShare * 0.45 : 0, bestLangMatch * (0.65 + (profile.languageWeights[primaryUserLang] || 0) * 0.35));
    } else if (input.onboarding?.languages?.length) {
      languageCompatibility = input.onboarding.languages.includes(candLang)
        ? 1.0
        : Math.max(...input.onboarding.languages.map((l) => languageCompatibilityScore(l, candLang)));
    } else {
      // Pure cold start: match regional popular language
      languageCompatibility = languageCompatibilityScore(regionDefaultLang, candLang);
    }

    // 3. Genre Compatibility (15%)
    let genreCompatibility = 0.5;
    if (classifiedSeed) {
      genreCompatibility = genreCompatibilityScore(classifiedSeed, cand);
    } else {
      const direct = profile.genreWeights[candGenreKey] || 0;
      const fam = profile.genreFamilyWeights[getGenreFamily(candGenreKey)] || 0;
      genreCompatibility = profile.isColdStart
        ? (cand.popularity ? cand.popularity / 100 : 0.6)
        : Math.min(1, direct * 1.4 + fam * 0.7 + 0.12);
    }

    // 4. User Listening Preferences (15%)
    const langPref = profile.languageWeights[candLang] || 0;
    const genrePref = profile.genreWeights[candGenreKey] || profile.genreFamilyWeights[getGenreFamily(candGenreKey)] || 0;
    const moodPref = profile.moodWeights[candMood] || 0;
    const artistPref = profile.artistWeights[candArtistKey] || 0;
    const likedBonus = profile.likedSet.has(cand.id) ? 0.15 : 0;
    const userPreferences = profile.isColdStart
      ? (cand.popularity || 60) / 100
      : Math.min(1, langPref * 0.4 + genrePref * 0.28 + moodPref * 0.16 + artistPref * 0.16 + likedBonus);

    // 5. Mood & Energy Compatibility (10%)
    let moodEnergy = 0.5;
    if (input.mode === 'mood' && input.mood && input.mood !== 'unknown') {
      moodEnergy = moodCompatibilityScore(input.mood, candMood);
      if (input.mood === 'energetic' || input.mood === 'party') {
        moodEnergy = moodEnergy * 0.7 + Math.min(1, (cand.energy || 50) / 100) * 0.3;
      } else if (input.mood === 'chill' || input.mood === 'sad' || input.mood === 'focus') {
        moodEnergy = moodEnergy * 0.7 + Math.max(0, 1 - (cand.energy || 50) / 100) * 0.3;
      }
    } else if (classifiedSeed) {
      const mScore = moodCompatibilityScore(classifiedSeed.mood || 'unknown', candMood);
      const eScore =
        typeof classifiedSeed.energy === 'number' && typeof cand.energy === 'number'
          ? Math.max(0, 1 - Math.abs(classifiedSeed.energy - cand.energy) / 100)
          : 0.5;
      moodEnergy = Number((mScore * 0.65 + eScore * 0.35).toFixed(4));
    } else {
      moodEnergy = profile.isColdStart ? 0.6 : Math.min(1, moodPref * 1.6 + 0.25);
    }

    // 6. Artist & Discovery Relevance (10%)
    const plays = playCounts[cand.id] || 0;
    const popNorm = Math.min(1, Math.max(0.2, (cand.popularity ?? 65) / 100));
    let artistDiscovery = 0.55;
    if (input.mode === 'discover_weekly') {
      // Favor fresh/unheard songs while respecting taste
      artistDiscovery = plays === 0 ? 0.92 : plays <= 2 ? 0.6 : 0.22;
    } else if (input.mode === 'trending_for_you') {
      artistDiscovery = popNorm;
    } else if (classifiedSeed && candArtistKey === normalizeArtistKey(classifiedSeed.artist)) {
      // Keep a balanced nod to same artist without flooding the queue
      artistDiscovery = 0.72;
    } else if (artistPref > 0.08) {
      artistDiscovery = Math.min(0.95, 0.55 + artistPref);
    } else {
      artistDiscovery = 0.45 + popNorm * 0.35;
    }

    // Collaborative Filtering boost
    const collaborativeBoost = collabScores.get(cand.id) || 0;

    // --- PENALTIES ---
    // A. Wrong language penalty (dynamic + strict language barrier for seeded radio/autoplay!)
    let languageMismatch = 0;
    if (candLang !== 'unknown') {
      const contextualSkips = profile.skipAfterSeedLanguage[`${seedLang}->${candLang}`] || 0;
      const globalLangSkips = profile.skippedLanguageCounts[candLang] || 0;
      const userHasLangAffinity = (profile.languageWeights[candLang] || 0) >= 0.2 && profile.isMultilingual;
      const langCompat = classifiedSeed && seedLang !== 'unknown' ? languageCompatibilityScore(seedLang, candLang) : 1.0;

      if (classifiedSeed && seedLang !== 'unknown' && langCompat < 0.5) {
        // Strict Spotify-grade language barrier: playing Hindi -> penalize English/Punjabi/Tamil severely
        languageMismatch = userHasLangAffinity && langCompat >= 0.2 ? 0.28 : 0.55;
      } else if (!classifiedSeed && !profile.isColdStart && primaryUserLang !== 'unknown' && languageCompatibilityScore(primaryUserLang, candLang) < 0.2) {
        // User listens mostly to e.g. Hindi with occasional English
        const engShare = profile.languageWeights[candLang] || 0;
        if (profile.isMultilingual && engShare >= 0.15) {
          languageMismatch = 0;
        } else {
          languageMismatch = engShare >= 0.12 ? Math.max(0.05, 0.26 - engShare) : 0.38;
        }
      } else if (profile.isColdStart && languageCompatibilityScore(regionDefaultLang, candLang) < 0.2) {
        languageMismatch = input.onboarding?.languages?.includes(candLang) ? 0 : 0.34;
      }

      if (contextualSkips > 0) {
        languageMismatch = Math.min(0.85, languageMismatch + contextualSkips * 0.2);
      } else if (globalLangSkips >= 2 && langPref < 0.18) {
        languageMismatch = Math.min(0.8, languageMismatch + globalLangSkips * 0.1);
      }
    }

    // B. Unrelated genre penalty
    let genreMismatch = 0;
    if (classifiedSeed && genreCompatibility < 0.2) {
      genreMismatch = 0.22;
    } else if (input.mode === 'mood' && input.mood && moodEnergy < 0.25) {
      genreMismatch = 0.25;
    }

    // C. Title-collision protection (TEST 4!)
    // Same title in different artist/language should NOT get a free ride
    let titleCollision = 0;
    if (classifiedSeed && detectTitleOnlyCollision(classifiedSeed, cand)) {
      titleCollision = 0.45;
    }

    // D. Repeat / freshness penalty
    let repeatPenalty = 0;
    if (profile.recentTrackIds.has(cand.id)) repeatPenalty += 0.12;
    if (input.mode === 'discover_weekly' && plays >= 2) repeatPenalty += Math.min(0.35, plays * 0.08);
    if (input.mode === 'autoplay' && profile.recentTrackIds.has(cand.id)) repeatPenalty += 0.25;

    // E. Skip penalty (track / artist / genre)
    let skipPenalty = 0;
    const tSkips = profile.skippedTrackCounts[cand.id] || 0;
    const aSkips = profile.skippedArtistCounts[candArtistKey] || 0;
    const gSkips = profile.skippedGenreCounts[candGenreKey] || 0;
    if (tSkips > 0) skipPenalty += Math.min(0.55, tSkips * 0.28);
    if (aSkips >= 2) skipPenalty += Math.min(0.35, aSkips * 0.09);
    if (gSkips >= 3 && genrePref < 0.15) skipPenalty += Math.min(0.25, gSkips * 0.05);

    const rawWeighted =
      musicalSimilarity * weights.musicalSimilarity +
      languageCompatibility * weights.languageCompatibility +
      genreCompatibility * weights.genreCompatibility +
      userPreferences * weights.userPreferences +
      moodEnergy * weights.moodEnergy +
      artistDiscovery * weights.artistDiscovery;

    const totalPenalty = languageMismatch + genreMismatch + titleCollision + repeatPenalty + skipPenalty;
    const finalScore = Number(
      Math.max(0, Math.min(1, rawWeighted + collaborativeBoost * 0.14 - totalPenalty)).toFixed(4)
    );

    const breakdown: RecommendationScoreBreakdown = {
      musicalSimilarity: Number(musicalSimilarity.toFixed(3)),
      languageCompatibility: Number(languageCompatibility.toFixed(3)),
      genreCompatibility: Number(genreCompatibility.toFixed(3)),
      userPreferences: Number(userPreferences.toFixed(3)),
      moodEnergy: Number(moodEnergy.toFixed(3)),
      artistDiscovery: Number(artistDiscovery.toFixed(3)),
      collaborativeBoost: Number(collaborativeBoost.toFixed(3)),
      penalties: {
        languageMismatch: Number(languageMismatch.toFixed(3)),
        genreMismatch: Number(genreMismatch.toFixed(3)),
        titleCollision: Number(titleCollision.toFixed(3)),
        duplicateOrVersion: 0,
        repeatPenalty: Number(repeatPenalty.toFixed(3)),
        skipPenalty: Number(skipPenalty.toFixed(3)),
        diversityPenalty: 0,
      },
      rawWeighted: Number(rawWeighted.toFixed(4)),
      finalScore,
    };

    const strategy: RecommendationItem['strategy'] = profile.isColdStart
      ? 'cold_start'
      : input.mode === 'discover_weekly'
      ? 'discovery'
      : collaborativeBoost >= 0.45 && musicalSimilarity >= 0.55
      ? 'hybrid'
      : collaborativeBoost >= 0.6
      ? 'collaborative'
      : 'content';

    scoredPool.push({
      track: cand,
      score: finalScore,
      strategy,
      reason: buildHumanReason(cand, classifiedSeed, breakdown, input.mode, profile.isColdStart),
      breakdown,
    });
  }

  // Sort by score descending, then apply duplicate canonical-key & artist diversity re-ranking
  scoredPool.sort((a, b) => b.score - a.score);

  const selected: RecommendationItem[] = [];
  const usedCanonicalKeys = new Set<string>();
  const artistCounts = new Map<string, number>();
  const maxPerArtist = input.mode === 'daily_mix' ? 3 : 2;
  const deferred: RecommendationItem[] = [];

  for (const item of scoredPool) {
    if (selected.length >= limit) break;
    const cKey = getCanonicalTrackKey(item.track);
    if (usedCanonicalKeys.has(cKey)) {
      item.breakdown.penalties.duplicateOrVersion = 1;
      filteredOut += 1;
      continue;
    }

    const aKey = normalizeArtistKey(item.track.artist);
    const aCount = artistCounts.get(aKey) || 0;
    if (aCount >= maxPerArtist) {
      item.breakdown.penalties.diversityPenalty = 0.18;
      deferred.push(item);
      continue;
    }

    usedCanonicalKeys.add(cKey);
    artistCounts.set(aKey, aCount + 1);
    selected.push(item);
  }

  // Only backfill from deferred if we don't have enough unique-artist tracks
  for (const item of deferred) {
    if (selected.length >= limit) break;
    const cKey = getCanonicalTrackKey(item.track);
    if (usedCanonicalKeys.has(cKey)) continue;
    usedCanonicalKeys.add(cKey);
    selected.push(item);
  }

  // For genuinely multilingual users in unseeded mix modes, reflect their secondary languages proportionally
  if (
    !classifiedSeed &&
    profile.isMultilingual &&
    (input.mode === 'daily_mix' || input.mode === 'made_for_you' || input.mode === 'discover_weekly') &&
    selected.length >= 4
  ) {
    const secondaryLangs = Object.entries(profile.languageWeights)
      .filter(([lang, share]) => lang !== primaryUserLang && lang !== 'unknown' && share >= 0.15)
      .sort((a, b) => b[1] - a[1]);

    for (const [secLang, share] of secondaryLangs) {
      const targetCount = Math.max(1, Math.min(Math.floor(limit * 0.4), Math.round(limit * share)));
      const currentCount = selected.filter((it) => it.track.language === secLang).length;
      const missing = targetCount - currentCount;
      if (missing <= 0) continue;

      const secCandidates = scoredPool.filter(
        (it) =>
          it.track.language === secLang &&
          it.breakdown.penalties.skipPenalty < 0.3 &&
          !usedCanonicalKeys.has(getCanonicalTrackKey(it.track))
      );

      let added = 0;
      for (const secItem of secCandidates) {
        if (added >= missing) break;
        // Replace lowest-scoring primary-language entry near the tail
        let replaceIdx = -1;
        for (let i = selected.length - 1; i >= 0; i--) {
          if (selected[i].track.language === primaryUserLang) {
            replaceIdx = i;
            break;
          }
        }
        if (replaceIdx >= 0) {
          usedCanonicalKeys.add(getCanonicalTrackKey(secItem.track));
          selected[replaceIdx] = secItem;
          added += 1;
        }
      }
    }
    selected.sort((a, b) => b.score - a.score);
  }

  const topKeys = (map: Record<string, number>, n = 4) =>
    Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([k]) => k);

  const output: RecommendationOutput = {
    mode: input.mode,
    items: selected,
    profile: {
      totalInteractions: profile.totalInteractions,
      confidence: profile.confidence,
      isColdStart: profile.isColdStart,
      isMultilingual: profile.isMultilingual,
      languageWeights: profile.languageWeights,
      languageCounts: profile.languageCounts,
      genreWeights: profile.genreWeights,
      genreFamilyWeights: profile.genreFamilyWeights,
      moodWeights: profile.moodWeights,
      artistWeights: profile.artistWeights,
      skippedTrackCounts: profile.skippedTrackCounts,
      skippedArtistCounts: profile.skippedArtistCounts,
      skippedLanguageCounts: profile.skippedLanguageCounts,
      skippedGenreCounts: profile.skippedGenreCounts,
      skipAfterSeedLanguage: profile.skipAfterSeedLanguage,
      preferredBpmRange: profile.preferredBpmRange,
      preferredEnergyMean: profile.preferredEnergyMean,
      topLanguages: topKeys(profile.languageWeights),
      topGenres: topKeys(profile.genreWeights),
      topMoods: topKeys(profile.moodWeights),
      topArtists: topKeys(profile.artistWeights),
    },
    weights,
    cacheHit: false,
    latencyMs: Date.now() - startMs,
    debugLog: {
      mode: input.mode,
      seedId: classifiedSeed?.id || null,
      seedLanguage: seedLang,
      candidateCount: classifiedCandidates.length,
      filteredOut,
      returnedCount: selected.length,
      topReason: selected[0]?.reason || 'No matching recommendations',
      timestamp: nowMs,
    },
  };

  if (recCache.size >= REC_CACHE_MAX_SIZE) {
    const oldestKey = recCache.keys().next().value;
    if (oldestKey) recCache.delete(oldestKey);
  }
  recCache.set(cacheKey, { ts: nowMs, output });

  return output;
}
