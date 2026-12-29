import type { HomeShelfConfig, Track } from '../types/music';

export const EQ_FREQUENCIES = [
  32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000,
] as const;

export const EQ_LABELS = [
  '32',
  '64',
  '125',
  '250',
  '500',
  '1K',
  '2K',
  '4K',
  '8K',
  '16K',
] as const;

export const EQ_PRESETS: Record<string, number[]> = {
  Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  'Bass Boost': [6, 5.5, 4, 2, 0.5, 0, 0, 0.5, 1, 1.5],
  Vocal: [-2, -1.5, -1, 1.5, 3.5, 4, 3, 1.5, 0, -1],
  Electronic: [4.5, 4, 2, 0, -1, 1.5, 2.5, 3.5, 4, 3],
  Rock: [4, 3, 1.5, -0.5, -1, 1, 2.5, 3.5, 3.5, 2.5],
  Acoustic: [2.5, 2, 1, 1, 2, 2, 1.5, 2.5, 3, 2],
  'Late Night': [3, 2.5, 1.5, 0, -1.5, -2, -1, 0, 1, 1],
};

export interface CamelotEntry {
  camelot: string;
  standard: string;
  num: number;
  letter: 'A' | 'B';
}

export const CAMELOT_WHEEL: CamelotEntry[] = [
  { camelot: '1A', standard: 'Ab min', num: 1, letter: 'A' },
  { camelot: '2A', standard: 'Eb min', num: 2, letter: 'A' },
  { camelot: '3A', standard: 'Bb min', num: 3, letter: 'A' },
  { camelot: '4A', standard: 'F min', num: 4, letter: 'A' },
  { camelot: '5A', standard: 'C min', num: 5, letter: 'A' },
  { camelot: '6A', standard: 'G min', num: 6, letter: 'A' },
  { camelot: '7A', standard: 'D min', num: 7, letter: 'A' },
  { camelot: '8A', standard: 'A min', num: 8, letter: 'A' },
  { camelot: '9A', standard: 'E min', num: 9, letter: 'A' },
  { camelot: '10A', standard: 'B min', num: 10, letter: 'A' },
  { camelot: '11A', standard: 'F# min', num: 11, letter: 'A' },
  { camelot: '12A', standard: 'Db min', num: 12, letter: 'A' },
  { camelot: '1B', standard: 'B maj', num: 1, letter: 'B' },
  { camelot: '2B', standard: 'F# maj', num: 2, letter: 'B' },
  { camelot: '3B', standard: 'Db maj', num: 3, letter: 'B' },
  { camelot: '4B', standard: 'Ab maj', num: 4, letter: 'B' },
  { camelot: '5B', standard: 'Eb maj', num: 5, letter: 'B' },
  { camelot: '6B', standard: 'Bb maj', num: 6, letter: 'B' },
  { camelot: '7B', standard: 'F maj', num: 7, letter: 'B' },
  { camelot: '8B', standard: 'C maj', num: 8, letter: 'B' },
  { camelot: '9B', standard: 'G maj', num: 9, letter: 'B' },
  { camelot: '10B', standard: 'D maj', num: 10, letter: 'B' },
  { camelot: '11B', standard: 'A maj', num: 11, letter: 'B' },
  { camelot: '12B', standard: 'E maj', num: 12, letter: 'B' },
];

export const DEFAULT_HOME_SHELVES: HomeShelfConfig[] = [
  { id: 'pinned', visible: true, order: 0 },
  { id: 'featured', visible: true, order: 1 },
  { id: 'trending', visible: true, order: 2 },
  { id: 'recent', visible: true, order: 3 },
  { id: 'radio', visible: true, order: 4 },
];

export const HERO_BACKDROP_IMAGE =
  '/src/assets/images/hero_studio_backdrop_1798539915211.jpg';

export const FEATURED_COLLECTIONS = [
  {
    id: 'col-midnight',
    title: 'Night Drive',
    subtitle: 'Synthwave, nocturnal pop & late electronica',
    query: 'midnight synthwave',
    cover: '/src/assets/images/cover_midnight_drive_1798539914839.jpg',
  },
  {
    id: 'col-velvet',
    title: 'Velvet Echo',
    subtitle: 'Warm downtempo, neo-soul & glass textures',
    query: 'neo soul downtempo',
    cover: '/src/assets/images/cover_velvet_echo_1798539915377.jpg',
  },
  {
    id: 'col-analog',
    title: 'Analog Pulse',
    subtitle: 'Indietronica, vinyl grooves & modern funk',
    query: 'indie electronic funk',
    cover: '/src/assets/images/cover_analog_pulse_1798539916561.jpg',
  },
  {
    id: 'col-aurora',
    title: 'Aurora Drift',
    subtitle: 'Ambient piano, atmospheric film & calm focus',
    query: 'ambient piano atmospheric',
    cover: '/src/assets/images/cover_aurora_drift_1798539916342.jpg',
  },
];

// Deterministic pseudo-metadata generator for tracks lacking embedded BPM/key tags
export function estimateTrackAudioMeta(seedText: string, genre?: string) {
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  const g = (genre || '').toLowerCase();
  let minBpm = 88;
  let maxBpm = 128;
  if (g.includes('electronic') || g.includes('dance') || g.includes('house')) {
    minBpm = 118;
    maxBpm = 134;
  } else if (g.includes('hip') || g.includes('rap') || g.includes('r&b')) {
    minBpm = 78;
    maxBpm = 104;
  } else if (g.includes('rock') || g.includes('metal') || g.includes('punk')) {
    minBpm = 110;
    maxBpm = 152;
  } else if (g.includes('ambient') || g.includes('classical') || g.includes('jazz')) {
    minBpm = 68;
    maxBpm = 106;
  }
  const bpm = minBpm + (hash % (maxBpm - minBpm + 1));
  const keyEntry = CAMELOT_WHEEL[(hash >>> 4) % CAMELOT_WHEEL.length];
  const energy = 35 + ((hash >>> 8) % 61);
  return {
    bpm,
    keyCamelot: keyEntry.camelot,
    keyStandard: keyEntry.standard,
    energy,
  };
}

// Smart harmonic + tempo flow reorder using greedy nearest-neighbor on Camelot wheel
export function smartReorderTracks(tracks: Track[]): Track[] {
  if (tracks.length <= 2) return [...tracks];
  const parseCam = (c: string) => {
    const match = c.match(/^(\d+)([AB])$/);
    if (!match) return { num: 8, letter: 'A' };
    return { num: parseInt(match[1], 10), letter: match[2] };
  };
  const scoreTransition = (a: Track, b: Track): number => {
    const ca = parseCam(a.keyCamelot);
    const cb = parseCam(b.keyCamelot);
    const rawDiff = Math.abs(ca.num - cb.num);
    const wheelDist = Math.min(rawDiff, 12 - rawDiff);
    const modePenalty = ca.letter === cb.letter ? 0 : wheelDist === 0 ? 0.5 : 2.2;
    const bpmDiff = Math.abs(a.bpm - b.bpm) / 10;
    const energyDiff = Math.abs(a.energy - b.energy) / 35;
    return wheelDist * 1.4 + modePenalty + bpmDiff * 1.6 + energyDiff * 0.9;
  };

  const remaining = [...tracks].sort((a, b) => a.energy - b.energy);
  const ordered: Track[] = [remaining.shift()!];

  while (remaining.length > 0) {
    const prev = ordered[ordered.length - 1];
    let bestIdx = 0;
    let bestScore = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const s = scoreTransition(prev, remaining[i]);
      if (s < bestScore) {
        bestScore = s;
        bestIdx = i;
      }
    }
    ordered.push(remaining.splice(bestIdx, 1)[0]);
  }
  return ordered;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

// Lightweight transliteration helper for Cyrillic, Japanese Hiragana/Katakana, and Korean Hangul
const CYRILLIC_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', і: 'i', ї: 'yi', є: 'ye', ґ: 'g',
};

const KANA_MAP: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'wo', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po', ゃ: 'ya', ゅ: 'yu', ょ: 'yo', っ: '',
  ア: 'a', イ: 'i', ウ: 'u', エ: 'e', オ: 'o', カ: 'ka', キ: 'ki', ク: 'ku', ケ: 'ke', コ: 'ko',
  サ: 'sa', シ: 'shi', ス: 'su', セ: 'se', ソ: 'so', タ: 'ta', チ: 'chi', ツ: 'tsu', テ: 'te', ト: 'to',
  ナ: 'na', ニ: 'ni', ヌ: 'nu', ネ: 'ne', ノ: 'no', ハ: 'ha', ヒ: 'hi', フ: 'fu', ヘ: 'he', ホ: 'ho',
  マ: 'ma', ミ: 'mi', ム: 'mu', メ: 'me', モ: 'mo', ヤ: 'ya', ユ: 'yu', ヨ: 'yo',
  ラ: 'ra', リ: 'ri', ル: 'ru', レ: 're', ロ: 'ro', ワ: 'wa', ヲ: 'wo', ン: 'n',
  ガ: 'ga', ギ: 'gi', グ: 'gu', ゲ: 'ge', ゴ: 'go', ザ: 'za', ジ: 'ji', ズ: 'zu', ゼ: 'ze', ゾ: 'zo',
  ダ: 'da', デ: 'de', ド: 'do', バ: 'ba', ビ: 'bi', ブ: 'bu', ベ: 'be', ボ: 'bo',
  パ: 'pa', ピ: 'pi', プ: 'pu', ペ: 'pe', ポ: 'po', ー: '-',
};

const HANGUL_CHO = [
  'g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h',
];
const HANGUL_JUNG = [
  'a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i',
];
const HANGUL_JONG = [
  '', 'k', 'k', 'ks', 'n', 'nj', 'nh', 't', 'l', 'lg', 'lm', 'lb', 'ls', 'lt', 'lp', 'lh', 'm', 'p', 'ps', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't',
];

export function romanizeText(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const idx = code - 0xac00;
      const cho = Math.floor(idx / 588);
      const jung = Math.floor((idx % 588) / 28);
      const jong = idx % 28;
      out += HANGUL_CHO[cho] + HANGUL_JUNG[jung] + HANGUL_JONG[jong];
    } else if (KANA_MAP[ch] !== undefined) {
      out += KANA_MAP[ch];
    } else if (CYRILLIC_MAP[ch.toLowerCase()] !== undefined) {
      const mapped = CYRILLIC_MAP[ch.toLowerCase()];
      out += ch !== ch.toLowerCase() && mapped
        ? mapped[0].toUpperCase() + mapped.slice(1)
        : mapped;
    } else {
      out += ch;
    }
  }
  return out;
}

export function needsRomanization(input: string): boolean {
  return /[\u0400-\u04FF\u3040-\u30FF\uAC00-\uD7A3]/.test(input);
}
