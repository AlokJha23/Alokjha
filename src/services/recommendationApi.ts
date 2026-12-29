import { VERIFIED_CATALOG } from '../data/verifiedCatalog';
import type {
  OnboardingPreferences,
  PlayEvent,
  RecommendationMode,
  SkipEvent,
  SongLanguage,
  SongMood,
  Track,
} from '../types/music';
import {
  generateRecommendations,
  type RecommendationOutput,
} from './recommendationEngine';

export interface RecommendationRequestPayload {
  mode: RecommendationMode;
  seedTrack?: Track | null;
  candidates?: Track[];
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
  limit?: number;
}

/**
 * Calls backend hybrid recommendation endpoint (/api/recommend) with caching,
 * falling back seamlessly to the identical local engine if offline.
 */
export async function fetchRecommendations(
  payload: RecommendationRequestPayload
): Promise<RecommendationOutput> {
  try {
    const res = await fetch('/api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return (await res.json()) as RecommendationOutput;
    }
  } catch {
    // Offline or network hiccup — run identical local engine seamlessly
  }

  const merged = new Map<string, Track>();
  for (const tr of VERIFIED_CATALOG) merged.set(tr.id, tr);
  for (const tr of payload.candidates || []) {
    if (tr?.id && !merged.has(tr.id)) merged.set(tr.id, tr);
  }

  return generateRecommendations({
    mode: payload.mode,
    candidates: Array.from(merged.values()),
    seedTrack: payload.seedTrack,
    mood: payload.mood,
    region: payload.region,
    history: payload.history,
    skipEvents: payload.skipEvents,
    likedIds: payload.likedIds,
    playlistTrackIds: payload.playlistTrackIds,
    followedArtists: payload.followedArtists,
    hiddenTrackIds: payload.hiddenTrackIds,
    excludedTasteTrackIds: payload.excludedTasteTrackIds,
    playCounts: payload.playCounts,
    onboarding: payload.onboarding,
    limit: payload.limit,
  });
}

export function sendRecommendationFeedback(
  type: 'play' | 'complete' | 'skip' | 'like' | 'unlike' | 'playlist_add' | 'repeat' | 'hide',
  track: Track,
  meta?: { playedSeconds?: number; seedLanguage?: SongLanguage }
): void {
  fetch('/api/recommend/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type,
      track,
      playedSeconds: meta?.playedSeconds,
      seedLanguage: meta?.seedLanguage,
    }),
  }).catch(() => {
    // Non-blocking telemetry feedback
  });
}
