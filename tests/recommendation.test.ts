import assert from 'node:assert/strict';
import { VERIFIED_CATALOG } from '../src/data/verifiedCatalog.ts';
import {
  buildUserTasteProfile,
  clearRecommendationCache,
  DEFAULT_RECOMMENDATION_WEIGHTS,
  generateRecommendations,
  getRecommendationCacheStats,
  normalizeWeights,
} from '../src/services/recommendationEngine.ts';
import {
  areSameSongOrVersion,
  detectTitleOnlyCollision,
} from '../src/services/songIntelligence.ts';
import type { PlayEvent, SkipEvent, Track } from '../src/types/music.ts';

const byId = (id: string): Track => {
  const found = VERIFIED_CATALOG.find((t) => t.id === id);
  if (!found) throw new Error(`Track not found in VERIFIED_CATALOG: ${id}`);
  return found;
};

const NOW = Date.now();
const makePlayEvent = (t: Track, agoDays = 0, completed = true): PlayEvent => ({
  trackId: t.id,
  title: t.title,
  artist: t.artist,
  genre: t.genre || 'Music',
  subgenre: t.subgenre,
  language: t.language,
  mood: t.mood,
  bpm: t.bpm,
  keyCamelot: t.keyCamelot,
  listenedSeconds: completed ? t.duration : Math.round(t.duration * 0.6),
  duration: t.duration,
  completed,
  skipped: false,
  timestamp: NOW - agoDays * 86_400_000,
});

const makeSkipEvent = (
  t: Track,
  seedLanguage?: Track['language'],
  agoHours = 1
): SkipEvent => ({
  trackId: t.id,
  artist: t.artist,
  genre: t.genre || 'Music',
  language: t.language || 'unknown',
  mood: t.mood || 'unknown',
  seedLanguage,
  playedSeconds: 8,
  duration: t.duration,
  timestamp: NOW - agoHours * 3_600_000,
});

function runTest(name: string, fn: () => void) {
  clearRecommendationCache();
  fn();
  console.log(`PASS  ${name}`);
}

// TEST 1: Hindi romantic song -> similar Hindi romantic songs + version dedup
runTest('TEST 1: Hindi romantic seed recommends similar Hindi ballads & deduplicates Lo-Fi version', () => {
  const seed = byId('vc-hi-rom-1'); // Tum Hi Ho (Arijit Singh, Hindi, romantic)
  const lofiDup = byId('vc-hi-rom-13'); // Tum Hi Ho (Lo-Fi Slowed)
  assert.equal(areSameSongOrVersion(seed, lofiDup), true, 'Lo-Fi Slowed should match seed version');

  const out = generateRecommendations({
    mode: 'similar',
    seedTrack: seed,
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history: [makePlayEvent(seed)],
    skipEvents: [],
    likedIds: [seed.id],
    limit: 8,
  });

  assert.equal(out.items.length, 8, 'Expected 8 recommendations');
  assert.equal(
    out.items.some((it) => it.track.id === lofiDup.id),
    false,
    'Alternate Lo-Fi version of seed track must be deduplicated'
  );
  assert.equal(
    out.items.some((it) => it.track.language === 'english'),
    false,
    'English tracks must NOT appear when playing a Hindi romantic song'
  );
  const top5Hindi = out.items.slice(0, 5).filter((it) => it.track.language === 'hindi').length;
  assert.equal(top5Hindi, 5, 'All top 5 recommendations must be Hindi');
  const romanticOrSad = out.items
    .slice(0, 5)
    .filter((it) => it.track.mood === 'romantic' || it.track.mood === 'sad').length;
  assert.ok(romanticOrSad >= 4, `Expected >=4 romantic/sad Hindi ballads in top 5, got ${romanticOrSad}`);
});

// TEST 2: Punjabi energetic song -> similar Punjabi energetic/party tracks
runTest('TEST 2: Punjabi energetic seed recommends Punjabi energetic/party songs', () => {
  const seed = byId('vc-pa-eng-1'); // Excuses (AP Dhillon, Punjabi, energetic)
  const out = generateRecommendations({
    mode: 'similar',
    seedTrack: seed,
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history: [makePlayEvent(seed)],
    skipEvents: [],
    likedIds: [seed.id],
    limit: 8,
  });

  assert.equal(out.items.length, 8, 'Expected 8 recommendations');
  const top5Punjabi = out.items.slice(0, 5).filter((it) => it.track.language === 'punjabi').length;
  assert.equal(top5Punjabi, 5, `Expected all top 5 to be Punjabi, got ${top5Punjabi}`);
  assert.equal(
    out.items.some((it) => it.track.language === 'english'),
    false,
    'English songs must NOT leak into Punjabi energetic radio'
  );
  const highEnergy = out.items
    .slice(0, 5)
    .filter((it) => it.track.mood === 'energetic' || it.track.mood === 'party').length;
  assert.ok(highEnergy >= 4, `Expected >=4 energetic/party Punjabi tracks in top 5, got ${highEnergy}`);
});

// TEST 3: English pop song -> similar English pop songs
runTest('TEST 3: English pop seed recommends English pop songs', () => {
  const seed = byId('vc-en-pop-1'); // Blinding Lights (The Weeknd, English, Pop)
  const out = generateRecommendations({
    mode: 'similar',
    seedTrack: seed,
    candidates: VERIFIED_CATALOG,
    region: 'us',
    history: [makePlayEvent(seed)],
    skipEvents: [],
    likedIds: [seed.id],
    limit: 8,
  });

  assert.equal(out.items.length, 8, 'Expected 8 recommendations');
  const top5English = out.items.slice(0, 5).filter((it) => it.track.language === 'english').length;
  assert.equal(top5English, 5, `Expected all top 5 to be English, got ${top5English}`);
  const noIndianLeak = out.items.every(
    (it) => it.track.language !== 'hindi' && it.track.language !== 'punjabi' && it.track.language !== 'bhojpuri'
  );
  assert.equal(noIndianLeak, true, 'Hindi/Punjabi/Bhojpuri tracks must NOT leak into English pop radio');
});

// TEST 4: Identical-title collision ("Memories" Hindi vs English)
runTest('TEST 4: Identical title "Memories" distinguishes Hindi romantic vs English electronic', () => {
  const hiMem = byId('vc-hi-col-1'); // Memories by Mitraz (Hindi, romantic)
  const enMem = byId('vc-en-col-1'); // Memories by Daft Punk (English, electronic, party)
  assert.equal(detectTitleOnlyCollision(hiMem, enMem), true, 'Must detect title-only collision');
  assert.equal(areSameSongOrVersion(hiMem, enMem), false, 'Different language/artist same title are NOT same song');

  const hiOut = generateRecommendations({
    mode: 'similar',
    seedTrack: hiMem,
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history: [makePlayEvent(hiMem)],
    skipEvents: [],
    likedIds: [],
    limit: 10,
  });

  const enItemInHi = hiOut.items.find((it) => it.track.id === enMem.id);
  assert.equal(
    enItemInHi,
    undefined,
    'English electronic "Memories" must NOT appear in top 10 for Hindi romantic "Memories"'
  );
  assert.equal(
    hiOut.items.slice(0, 5).every((it) => it.track.language === 'hindi'),
    true,
    'Top 5 for Hindi "Memories" must be Hindi songs'
  );

  // Explicit check with huge limit to inspect penalty breakdown
  const hiFull = generateRecommendations({
    mode: 'similar',
    seedTrack: hiMem,
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history: [makePlayEvent(hiMem)],
    skipEvents: [],
    likedIds: [],
    limit: VERIFIED_CATALOG.length,
  });
  const collisionEntry = hiFull.items.find((it) => it.track.id === enMem.id);
  assert.ok(collisionEntry, 'Expected English Memories in full ranked list');
  assert.ok(
    collisionEntry.breakdown.penalties.titleCollision > 0,
    `Expected positive titleCollision penalty, got ${collisionEntry.breakdown.penalties.titleCollision}`
  );

  // Reverse direction: English electronic Memories
  const enOut = generateRecommendations({
    mode: 'similar',
    seedTrack: enMem,
    candidates: VERIFIED_CATALOG,
    region: 'us',
    history: [makePlayEvent(enMem)],
    skipEvents: [],
    likedIds: [],
    limit: 8,
  });
  assert.equal(
    enOut.items.some((it) => it.track.id === hiMem.id),
    false,
    'Hindi romantic "Memories" must NOT appear in top 8 for English electronic "Memories"'
  );
  assert.equal(
    enOut.items.slice(0, 5).every((it) => it.track.language === 'english'),
    true,
    'Top 5 for English "Memories" must be English songs'
  );
});

// TEST 5: Bilingual listener (regularly Hindi + occasionally English)
runTest('TEST 5: Bilingual listener reflects genuine Hindi majority + English minority taste', () => {
  const hindiTracks = [
    byId('vc-hi-rom-1'),
    byId('vc-hi-rom-2'),
    byId('vc-hi-rom-3'),
    byId('vc-hi-rom-4'),
    byId('vc-hi-rom-5'),
    byId('vc-hi-rom-6'),
  ];
  const englishTracks = [byId('vc-en-pop-9'), byId('vc-en-pop-1')];
  const history: PlayEvent[] = [
    ...hindiTracks.map((t, i) => makePlayEvent(t, i)),
    ...englishTracks.map((t, i) => makePlayEvent(t, i + 1)),
  ];

  const profile = buildUserTasteProfile({
    history,
    skipEvents: [],
    likedIds: [hindiTracks[0].id, englishTracks[0].id],
    candidates: VERIFIED_CATALOG,
  });

  assert.equal(profile.isMultilingual, true, 'User with 6 Hindi + 2 English listens must be marked multilingual');
  assert.ok(
    (profile.languageWeights.hindi || 0) > (profile.languageWeights.english || 0),
    'Hindi weight must exceed English weight'
  );

  const out = generateRecommendations({
    mode: 'daily_mix',
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history,
    skipEvents: [],
    likedIds: [hindiTracks[0].id, englishTracks[0].id],
    limit: 12,
  });

  const hiCount = out.items.filter((i) => i.track.language === 'hindi').length;
  const enCount = out.items.filter((i) => i.track.language === 'english').length;
  assert.ok(hiCount > enCount, `Expected Hindi (${hiCount}) > English (${enCount})`);
  assert.ok(enCount >= 1, `Expected at least 1 English recommendation for bilingual user, got ${enCount}`);
});

// TEST 6: Repeated skips of a song after a seed track escalate skip penalty
runTest('TEST 6: Repeated skips of a track after seed escalate skip penalty', () => {
  const seed = byId('vc-hi-rom-1');
  const skippedTrack = byId('vc-hi-rom-3');
  const skippedTrack2 = byId('vc-hi-rom-4');
  const skippedTrack3 = byId('vc-hi-rom-5');

  const before = generateRecommendations({
    mode: 'similar',
    seedTrack: seed,
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history: [makePlayEvent(seed)],
    skipEvents: [],
    likedIds: [],
    limit: VERIFIED_CATALOG.length,
  });
  const beforeItem = before.items.find((i) => i.track.id === skippedTrack.id);
  assert.ok(beforeItem, 'Expected skipped track in full baseline list');

  clearRecommendationCache();
  const after = generateRecommendations({
    mode: 'similar',
    seedTrack: seed,
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history: [makePlayEvent(seed)],
    skipEvents: [
      makeSkipEvent(skippedTrack, 'hindi', 3),
      makeSkipEvent(skippedTrack2, 'hindi', 2),
      makeSkipEvent(skippedTrack3, 'hindi', 1),
    ],
    likedIds: [],
    limit: VERIFIED_CATALOG.length,
  });
  const afterItem = after.items.find((i) => i.track.id === skippedTrack.id);
  assert.ok(afterItem, 'Expected skipped track in full post-skip list');

  assert.ok(
    afterItem.breakdown.penalties.skipPenalty > beforeItem.breakdown.penalties.skipPenalty,
    `Expected skipPenalty to escalate (${afterItem.breakdown.penalties.skipPenalty} vs ${beforeItem.breakdown.penalties.skipPenalty})`
  );
  assert.ok(
    afterItem.score < beforeItem.score,
    `Expected track score to drop after repeated skips (${afterItem.score} vs ${beforeItem.score})`
  );
});

// TEST 7: Brand-new cold-start user (no history)
runTest('TEST 7: Cold-start user uses onboarding preferences and region context', () => {
  const onboardingOut = generateRecommendations({
    mode: 'made_for_you',
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history: [],
    skipEvents: [],
    likedIds: [],
    onboarding: {
      languages: ['punjabi'],
      genres: [],
      moods: ['energetic'],
      completed: true,
    },
    limit: 6,
  });

  assert.equal(onboardingOut.items.length, 6, 'Expected 6 cold-start recommendations');
  assert.equal(onboardingOut.profile.isColdStart, true, 'Must detect cold-start user');
  assert.equal(
    onboardingOut.items.every((it) => it.strategy === 'cold_start'),
    true,
    'Cold-start items must carry strategy=cold_start'
  );
  const punjabiTop = onboardingOut.items.filter((it) => it.track.language === 'punjabi').length;
  assert.ok(punjabiTop >= 4, `Expected >=4 Punjabi tracks for cold-start onboarding, got ${punjabiTop}`);

  // Also test completely empty onboarding with India region fallback
  clearRecommendationCache();
  const regionFallback = generateRecommendations({
    mode: 'trending_for_you',
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history: [],
    skipEvents: [],
    likedIds: [],
    limit: 6,
  });
  assert.equal(regionFallback.items.length, 6);
  const indianRegionCount = regionFallback.items.filter((it) =>
    ['hindi', 'punjabi', 'tamil', 'telugu', 'bhojpuri', 'urdu'].includes(it.track.language || '')
  ).length;
  assert.ok(indianRegionCount >= 5, `Expected >=5 Indian regional tracks for region='in', got ${indianRegionCount}`);
});

// Extra assertions: Caching & weight normalization
runTest('BONUS: Cache hit/invalidation and configurable weight normalization', () => {
  const seed = byId('vc-hi-rom-1');
  const first = generateRecommendations({
    mode: 'similar',
    seedTrack: seed,
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history: [],
    skipEvents: [],
    likedIds: [],
    limit: 5,
  });
  assert.equal(first.cacheHit, false, 'First call must be a cache miss');
  assert.ok(getRecommendationCacheStats().size >= 1, 'Cache size must increment');

  const second = generateRecommendations({
    mode: 'similar',
    seedTrack: seed,
    candidates: VERIFIED_CATALOG,
    region: 'in',
    history: [],
    skipEvents: [],
    likedIds: [],
    limit: 5,
  });
  assert.equal(second.cacheHit, true, 'Identical repeat call must hit cache');

  clearRecommendationCache();
  assert.equal(getRecommendationCacheStats().size, 0, 'Cache must be empty after clear');

  const w = normalizeWeights({ languageCompatibility: 2, musicalSimilarity: 2, genreCompatibility: 0, userPreferences: 0, moodEnergy: 0, artistDiscovery: 0 });
  const sum = Object.values(w).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 0.01, `Normalized weights must sum to ~1, got ${sum}`);
  const defSum = Object.values(DEFAULT_RECOMMENDATION_WEIGHTS).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(defSum - 1) < 0.01, `Default weights must sum to ~1, got ${defSum}`);
});

console.log('\nALL RECOMMENDATION ENGINE TESTS PASSED');
