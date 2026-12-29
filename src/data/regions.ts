import type { RegionCode } from '../types/music';
import { FEATURED_COLLECTIONS } from './presets';

export interface RegionFeaturedItem {
  id: string;
  title: string;
  subtitle: string;
  query: string;
  cover: string;
}

export interface RegionMixItem {
  id: string;
  title: string;
  subtitle: string;
  query: string;
  cover: string;
}

export interface RegionBrowseCategory {
  label: string;
  query: string;
  bg: string;
}

export interface RegionConfig {
  code: RegionCode;
  name: string;
  shortLabel: string;
  itunesCountry?: string; // undefined = global (no country restriction)
  radioCountry?: string;
  radioDefaultTag: string;
  radioGenres: string[];
  radioBuilderSeed: string;
  radioBuilderMood: string;
  aiLanguageHint: string;
  trendingQueries: string[];
  albumQuery: string;
  releaseQuery: string;
  podcastQuery: string;
  audiobookQuery: string;
  trendingSearches: string[];
  personalizedFallback: string[];
  genreChips: string[];
  moodQueries: Record<string, string>;
  browseCategories: RegionBrowseCategory[];
  featuredCollections: RegionFeaturedItem[];
  madeForYou: RegionMixItem[];
  daylist: {
    morning: { title: string; query: string };
    midday: { title: string; query: string };
    evening: { title: string; query: string };
    night: { title: string; query: string };
  };
  aiPlaylistPrompts: string[];
  blendPlaceholder: string;
  searchPlaceholderHint: string;
}

const COVERS = [
  FEATURED_COLLECTIONS[0]?.cover || '',
  FEATURED_COLLECTIONS[1]?.cover || '',
  FEATURED_COLLECTIONS[2]?.cover || '',
  FEATURED_COLLECTIONS[3]?.cover || '',
];

export const REGION_CONFIGS: Record<RegionCode, RegionConfig> = {
  in: {
    code: 'in',
    name: 'India',
    shortLabel: 'IN',
    itunesCountry: 'in',
    radioCountry: 'India',
    radioDefaultTag: 'bollywood',
    radioGenres: ['All', 'Bollywood', 'Hindi', 'Punjabi', 'Tamil', 'Telugu', 'Classical', 'Pop', 'Ambient'],
    radioBuilderSeed: 'Bollywood',
    radioBuilderMood: 'Late Night',
    aiLanguageHint: 'Hindi, Bollywood, Punjabi, Indian Indie, Tamil, Telugu, and Indian Pop',
    trendingQueries: ['Bollywood hits 2025', 'Hindi top songs', 'Punjabi hits 2025'],
    albumQuery: 'Bollywood album',
    releaseQuery: 'Hindi new song 2025',
    podcastQuery: 'India Hindi podcast',
    audiobookQuery: 'Indian bestseller biography audiobook',
    trendingSearches: [
      'Arijit Singh',
      'Pritam',
      'Shreya Ghoshal',
      'Diljit Dosanjh',
      'Anirudh Ravichander',
      'A.R. Rahman',
      'Jubin Nautiyal',
      'AP Dhillon',
    ],
    personalizedFallback: ['Arijit Singh', 'A.R. Rahman', 'Shreya Ghoshal', 'Diljit Dosanjh'],
    genreChips: [
      'Bollywood',
      'Hindi Pop',
      'Punjabi',
      'Tamil',
      'Telugu',
      'Indian Indie',
      'Sufi',
      'Ghazal',
      'Lo-Fi Hindi',
    ],
    moodQueries: {
      Chill: 'Hindi chill acoustic songs',
      Happy: 'Bollywood feel good dance songs',
      Sad: 'Arijit Singh sad Hindi songs',
      Party: 'Bollywood Punjabi party hits',
      Workout: 'Punjabi gym workout songs',
      Sleep: 'Hindi lofi calm sleep music',
      'Road Trip': 'Bollywood road trip highway songs',
      Focus: 'Indian instrumental bansuri focus',
    },
    browseCategories: [
      { label: 'Bollywood', query: 'Bollywood hits', bg: 'from-rose-500/85 to-orange-600/85' },
      { label: 'Punjabi', query: 'Punjabi hit songs', bg: 'from-amber-500/85 to-orange-700/85' },
      { label: 'Hindi Pop', query: 'Hindi pop romantic hits', bg: 'from-pink-500/85 to-fuchsia-600/85' },
      { label: 'Tamil', query: 'Tamil superhit songs', bg: 'from-cyan-500/85 to-blue-700/85' },
      { label: 'Telugu', query: 'Telugu trending songs', bg: 'from-emerald-500/85 to-teal-700/85' },
      { label: 'Lo-Fi Hindi', query: 'Hindi lofi slow reverb', bg: 'from-indigo-500/85 to-violet-700/85' },
      { label: 'Indian Indie', query: 'Prateek Kuhad Anuv Jain indie India', bg: 'from-sky-500/85 to-indigo-700/85' },
      { label: 'Romantic', query: 'Bollywood romantic love songs', bg: 'from-red-500/85 to-rose-700/85' },
      { label: 'Desi Workout', query: 'Punjabi Bollywood gym workout', bg: 'from-lime-500/85 to-green-700/85' },
      { label: 'Sufi & Ghazal', query: 'Sufi ghazal Nusrat Rahat', bg: 'from-purple-500/85 to-indigo-800/85' },
      { label: '90s Bollywood', query: '90s Hindi evergreen songs', bg: 'from-orange-600/85 to-red-800/85' },
      { label: 'Devotional', query: 'Hindi bhajan devotional songs', bg: 'from-yellow-500/85 to-amber-700/85' },
    ],
    featuredCollections: [
      {
        id: 'in-night',
        title: 'Bollywood Night Drive',
        subtitle: 'Arijit, Pritam & late-night Hindi melodies',
        query: 'Bollywood late night romantic',
        cover: COVERS[0],
      },
      {
        id: 'in-sufi',
        title: 'Sufi & Velvet',
        subtitle: 'Soulful qawwali, acoustic & heartfelt voices',
        query: 'Sufi Hindi acoustic',
        cover: COVERS[1],
      },
      {
        id: 'in-punjabi',
        title: 'Punjabi Pulse',
        subtitle: 'High-energy Diljit, AP Dhillon & Desi bangers',
        query: 'Punjabi trending hits',
        cover: COVERS[2],
      },
      {
        id: 'in-indie',
        title: 'Indian Indie Chill',
        subtitle: 'Warm indie guitar, soft Hindi & peaceful vibes',
        query: 'Anuv Jain Prateek Kuhad Indian indie',
        cover: COVERS[3],
      },
    ],
    madeForYou: [
      {
        id: 'daily-mix-1',
        title: 'Daily Mix 1',
        subtitle: 'Bollywood romantic & Arijit Singh essentials',
        query: 'Arijit Singh Pritam Shreya Ghoshal',
        cover: COVERS[0],
      },
      {
        id: 'daily-mix-2',
        title: 'Daily Mix 2',
        subtitle: 'Punjabi hits & high-energy Desi anthems',
        query: 'Diljit Dosanjh AP Dhillon Punjabi hits',
        cover: COVERS[1],
      },
      {
        id: 'discover-weekly',
        title: 'Discover Weekly',
        subtitle: 'Fresh Indian indie & acoustic discoveries',
        query: 'Anuv Jain Prateek Kuhad Mitraz',
        cover: COVERS[2],
      },
      {
        id: 'release-radar',
        title: 'Release Radar',
        subtitle: 'New Hindi, Punjabi & South Indian drops',
        query: 'new Hindi Bollywood songs 2025',
        cover: COVERS[3],
      },
      {
        id: 'daylist',
        title: 'Daylist',
        subtitle: 'Desi moods curated for this time of day',
        query: 'Hindi chill acoustic evening songs',
        cover: COVERS[0],
      },
      {
        id: 'blend',
        title: 'Blend Mix',
        subtitle: 'Top India favorites for shared listening',
        query: 'top India Bollywood Hindi hits',
        cover: COVERS[2],
      },
    ],
    daylist: {
      morning: { title: 'Morning Chai & Acoustic', query: 'Hindi morning acoustic Bollywood' },
      midday: { title: 'Midday Desi Focus', query: 'Hindi lofi chill instrumental' },
      evening: { title: 'Golden Hour Bollywood', query: 'Bollywood romantic evening songs' },
      night: { title: 'Late Night Hindi Velvet', query: 'Arijit Singh late night slow Hindi' },
    },
    aiPlaylistPrompts: [
      'Relaxing Hindi night songs',
      'Energetic Punjabi morning mix',
      '90s Bollywood romantic hits',
      'Lo-Fi Hindi study music',
      'Indian road trip playlist',
      'Sufi & acoustic evening',
    ],
    blendPlaceholder: "Friend's favorite artist (e.g., Arijit Singh, Diljit Dosanjh)",
    searchPlaceholderHint: 'Search any song worldwide — recommendations stay set to India',
  },
  us: {
    code: 'us',
    name: 'United States',
    shortLabel: 'US',
    itunesCountry: 'us',
    radioCountry: 'The United States Of America',
    radioDefaultTag: 'pop',
    radioGenres: ['All', 'Pop', 'Hip Hop', 'Rock', 'Country', 'R&B', 'Jazz', 'Electronic', 'Ambient'],
    radioBuilderSeed: 'Indie Pop',
    radioBuilderMood: 'Late Night',
    aiLanguageHint: 'English (US Pop, Hip-Hop, R&B, Indie, Rock, Country)',
    trendingQueries: ['US top hits 2025', 'Billboard pop hits', 'American hip hop hits'],
    albumQuery: 'US top albums 2025',
    releaseQuery: 'new music releases 2025 US',
    podcastQuery: 'top US podcast culture tech',
    audiobookQuery: 'bestseller US audiobook',
    trendingSearches: [
      'Taylor Swift',
      'Kendrick Lamar',
      'Billie Eilish',
      'The Weeknd',
      'SZA',
      'Sabrina Carpenter',
      'Tame Impala',
      'Frank Ocean',
    ],
    personalizedFallback: ['Taylor Swift', 'The Weeknd', 'SZA', 'Kendrick Lamar'],
    genreChips: ['Pop', 'Hip-Hop', 'R&B', 'Country', 'Rock', 'Indie', 'Electronic', 'Jazz', 'Soul'],
    moodQueries: {
      Chill: 'chill indie US acoustic',
      Happy: 'upbeat feel good pop hits',
      Sad: 'sad emotional pop ballads',
      Party: 'US dance party hip hop hits',
      Workout: 'high energy gym hip hop rock',
      Sleep: 'ambient sleep calm piano',
      'Road Trip': 'American road trip rock pop',
      Focus: 'lofi beats deep focus study',
    },
    browseCategories: [
      { label: 'Pop', query: 'US pop hits 2025', bg: 'from-pink-500/85 to-fuchsia-600/85' },
      { label: 'Hip-Hop', query: 'US hip hop rap hits', bg: 'from-amber-500/85 to-orange-700/85' },
      { label: 'R&B', query: 'modern R&B soul hits', bg: 'from-purple-500/85 to-indigo-800/85' },
      { label: 'Country', query: 'country music hits', bg: 'from-yellow-600/85 to-amber-800/85' },
      { label: 'Indie', query: 'American indie rock chill', bg: 'from-emerald-500/85 to-teal-700/85' },
      { label: 'Electronic', query: 'electronic synthwave', bg: 'from-cyan-500/85 to-blue-700/85' },
      { label: 'Rock', query: 'classic rock anthems', bg: 'from-orange-600/85 to-red-800/85' },
      { label: 'Lo-Fi', query: 'lofi beats study', bg: 'from-indigo-500/85 to-violet-700/85' },
      { label: 'Workout', query: 'workout high energy', bg: 'from-lime-500/85 to-green-700/85' },
      { label: 'Focus', query: 'deep focus instrumental', bg: 'from-sky-500/85 to-indigo-700/85' },
      { label: 'Late Night', query: 'late night R&B ambient', bg: 'from-slate-600/85 to-zinc-800/85' },
      { label: 'Jazz', query: 'modern jazz smooth', bg: 'from-rose-500/85 to-red-800/85' },
    ],
    featuredCollections: [
      { id: 'us-night', title: 'Night Drive', subtitle: 'Nocturnal synth, R&B & late electronica', query: 'midnight synthwave', cover: COVERS[0] },
      { id: 'us-velvet', title: 'Velvet Echo', subtitle: 'Warm neo-soul & downtempo cuts', query: 'neo soul downtempo', cover: COVERS[1] },
      { id: 'us-analog', title: 'Analog Pulse', subtitle: 'Indietronica & modern funk grooves', query: 'indie electronic funk', cover: COVERS[2] },
      { id: 'us-aurora', title: 'Aurora Drift', subtitle: 'Ambient piano & calm focus', query: 'ambient piano atmospheric', cover: COVERS[3] },
    ],
    madeForYou: [
      { id: 'daily-mix-1', title: 'Daily Mix 1', subtitle: 'Pop & R&B essentials in the US', query: 'The Weeknd SZA Billie Eilish', cover: COVERS[0] },
      { id: 'daily-mix-2', title: 'Daily Mix 2', subtitle: 'Hip-hop & alt grooves', query: 'Kendrick Lamar Frank Ocean Tyler', cover: COVERS[1] },
      { id: 'discover-weekly', title: 'Discover Weekly', subtitle: 'Fresh indie & alt picks', query: 'Khruangbin Tame Impala Men I Trust', cover: COVERS[2] },
      { id: 'release-radar', title: 'Release Radar', subtitle: 'New US studio releases', query: 'new US pop releases 2025', cover: COVERS[3] },
      { id: 'daylist', title: 'Daylist', subtitle: 'Changes with your mood through the day', query: 'chill acoustic evening groove', cover: COVERS[0] },
      { id: 'blend', title: 'Blend Mix', subtitle: 'US favorites for shared listening', query: 'US top hits pop indie', cover: COVERS[2] },
    ],
    daylist: {
      morning: { title: 'Morning Acoustic Daylist', query: 'morning acoustic indie coffee' },
      midday: { title: 'Midday Focus Daylist', query: 'afternoon chill electronic focus' },
      evening: { title: 'Golden Hour Daylist', query: 'sunset indie pop soul groove' },
      night: { title: 'Late Night Velvet Daylist', query: 'late night ambient slow songs' },
    },
    aiPlaylistPrompts: [
      'Relaxing night music',
      'Energetic morning pop mix',
      'Emotional R&B ballads',
      'Study concentration lo-fi',
      'American road trip classics',
      'Late-night city drive',
    ],
    blendPlaceholder: "Friend's favorite artist (e.g., SZA, Tame Impala)",
    searchPlaceholderHint: 'Search any song worldwide — recommendations stay set to US',
  },
  gb: {
    code: 'gb',
    name: 'United Kingdom',
    shortLabel: 'UK',
    itunesCountry: 'gb',
    radioCountry: 'The United Kingdom Of Great Britain And Northern Ireland',
    radioDefaultTag: 'pop',
    radioGenres: ['All', 'Pop', 'Indie', 'Electronic', 'Drum and Bass', 'Rock', 'Jazz', 'Ambient'],
    radioBuilderSeed: 'UK Indie',
    radioBuilderMood: 'Evening',
    aiLanguageHint: 'British Pop, UK Indie, Garage, Grime, Electronic, Rock',
    trendingQueries: ['UK top 40 hits', 'British pop 2025', 'UK indie hits'],
    albumQuery: 'UK top albums 2025',
    releaseQuery: 'new UK music 2025',
    podcastQuery: 'UK culture comedy podcast',
    audiobookQuery: 'UK bestseller audiobook',
    trendingSearches: ['Dua Lipa', 'Coldplay', 'Fred again..', 'Arctic Monkeys', 'Central Cee', 'Ed Sheeran', 'RAYE', 'Sam Fender'],
    personalizedFallback: ['Coldplay', 'Dua Lipa', 'Fred again..', 'Arctic Monkeys'],
    genreChips: ['UK Pop', 'Indie', 'Garage', 'Grime', 'House', 'Rock', 'Soul', 'Jazz'],
    moodQueries: { Chill: 'UK chill indie acoustic', Happy: 'feel good British pop', Sad: 'emotional UK ballads', Party: 'UK garage house club', Workout: 'UK grime drum and bass', Sleep: 'ambient piano calm', 'Road Trip': 'British rock anthems', Focus: 'UK electronic ambient focus' },
    browseCategories: [
      { label: 'UK Pop', query: 'British pop hits', bg: 'from-pink-500/85 to-rose-700/85' },
      { label: 'UK Indie', query: 'British indie rock', bg: 'from-emerald-500/85 to-teal-700/85' },
      { label: 'UK Garage', query: 'UK garage electronic', bg: 'from-cyan-500/85 to-blue-700/85' },
      { label: 'Grime & Rap', query: 'UK rap grime hits', bg: 'from-amber-500/85 to-orange-700/85' },
      { label: 'Classic UK Rock', query: 'British rock classics', bg: 'from-orange-600/85 to-red-800/85' },
      { label: 'Soul & R&B', query: 'UK neo soul R&B', bg: 'from-purple-500/85 to-indigo-800/85' },
      { label: 'Focus', query: 'deep focus electronic', bg: 'from-sky-500/85 to-indigo-700/85' },
      { label: 'Late Night', query: 'late night UK electronic', bg: 'from-slate-600/85 to-zinc-800/85' },
    ],
    featuredCollections: [
      { id: 'gb-night', title: 'London Night Bus', subtitle: 'UK garage, Fred again.. & late beats', query: 'UK garage electronic night', cover: COVERS[0] },
      { id: 'gb-soul', title: 'Camden Soul', subtitle: 'Modern British R&B & velvet vocals', query: 'UK neo soul', cover: COVERS[1] },
      { id: 'gb-indie', title: 'Indie Anthems', subtitle: 'Arctic Monkeys, Sam Fender & guitar hooks', query: 'UK indie rock', cover: COVERS[2] },
      { id: 'gb-calm', title: 'Rainy Window', subtitle: 'Quiet British piano & ambient moods', query: 'British ambient piano', cover: COVERS[3] },
    ],
    madeForYou: [
      { id: 'daily-mix-1', title: 'Daily Mix 1', subtitle: 'UK chart pop & vocal favorites', query: 'Dua Lipa RAYE Coldplay', cover: COVERS[0] },
      { id: 'daily-mix-2', title: 'Daily Mix 2', subtitle: 'Indie & alternative Britain', query: 'Arctic Monkeys Sam Fender Foals', cover: COVERS[1] },
      { id: 'discover-weekly', title: 'Discover Weekly', subtitle: 'Fresh UK electronic & soul', query: 'Fred again.. Four Tet Jorja Smith', cover: COVERS[2] },
      { id: 'release-radar', title: 'Release Radar', subtitle: 'New UK releases this week', query: 'new UK music 2025', cover: COVERS[3] },
      { id: 'daylist', title: 'Daylist', subtitle: 'UK sounds matched to the hour', query: 'UK chill indie groove', cover: COVERS[0] },
      { id: 'blend', title: 'Blend Mix', subtitle: 'Top UK picks to share', query: 'UK top hits 2025', cover: COVERS[2] },
    ],
    daylist: {
      morning: { title: 'Morning Tea & Indie', query: 'UK acoustic indie morning' },
      midday: { title: 'Midday Focus', query: 'UK electronic chill focus' },
      evening: { title: 'Evening Soho Groove', query: 'UK soul funk evening' },
      night: { title: 'Late Night London', query: 'UK ambient electronic night' },
    },
    aiPlaylistPrompts: ['Rainy London indie evening', 'High-energy UK garage workout', 'British pop classics', 'Chill electronic study mix'],
    blendPlaceholder: "Friend's favorite artist (e.g., Coldplay, Fred again..)",
    searchPlaceholderHint: 'Search any song worldwide — recommendations stay set to UK',
  },
  pk: {
    code: 'pk',
    name: 'Pakistan',
    shortLabel: 'PK',
    itunesCountry: 'pk',
    radioCountry: 'Pakistan',
    radioDefaultTag: 'urdu',
    radioGenres: ['All', 'Urdu', 'Punjabi', 'Sufi', 'Ghazal', 'Pop', 'Ambient', 'Classical'],
    radioBuilderSeed: 'Coke Studio',
    radioBuilderMood: 'Evening',
    aiLanguageHint: 'Urdu, Pakistani Pop, Coke Studio, Punjabi, Sufi, and Ghazal',
    trendingQueries: ['Pakistani top songs', 'Coke Studio hits', 'Urdu romantic songs'],
    albumQuery: 'Pakistani music album',
    releaseQuery: 'new Pakistani song 2025',
    podcastQuery: 'Pakistan Urdu podcast',
    audiobookQuery: 'Urdu literature biography audiobook',
    trendingSearches: ['Atif Aslam', 'Ali Sethi', 'Kaifi Khalil', 'Coke Studio', 'Talha Anjum', 'Hasan Raheem', 'Nusrat Fateh Ali Khan', 'Shubh'],
    personalizedFallback: ['Atif Aslam', 'Ali Sethi', 'Kaifi Khalil', 'Talha Anjum'],
    genreChips: ['Urdu Pop', 'Coke Studio', 'Pakistani Hip-Hop', 'Punjabi', 'Sufi', 'Ghazal', 'Qawwali', 'Indie'],
    moodQueries: { Chill: 'Urdu chill acoustic songs', Happy: 'Pakistani upbeat pop', Sad: 'Atif Aslam sad Urdu songs', Party: 'Punjabi Desi party hits', Workout: 'Pakistani hip hop workout', Sleep: 'soft Sufi ghazal calm', 'Road Trip': 'Coke Studio road trip', Focus: 'instrumental sitar focus' },
    browseCategories: [
      { label: 'Coke Studio', query: 'Coke Studio Pakistan', bg: 'from-rose-500/85 to-red-700/85' },
      { label: 'Urdu Pop', query: 'Pakistani pop hits', bg: 'from-emerald-500/85 to-teal-700/85' },
      { label: 'Desi Hip-Hop', query: 'Young Stunners Talha Anjum', bg: 'from-amber-500/85 to-orange-700/85' },
      { label: 'Sufi & Qawwali', query: 'Nusrat Fateh Ali Khan qawwali', bg: 'from-purple-500/85 to-indigo-800/85' },
      { label: 'Ghazal', query: 'Urdu ghazal classics', bg: 'from-indigo-500/85 to-violet-700/85' },
      { label: 'Punjabi', query: 'Punjabi trending hits', bg: 'from-pink-500/85 to-fuchsia-600/85' },
    ],
    featuredCollections: [
      { id: 'pk-coke', title: 'Coke Studio Gold', subtitle: 'Iconic live fusion & timeless voices', query: 'Coke Studio hits', cover: COVERS[0] },
      { id: 'pk-sufi', title: 'Sufi Nights', subtitle: 'Nusrat, Abida & soulful qawwali', query: 'Sufi qawwali Pakistan', cover: COVERS[1] },
      { id: 'pk-hh', title: 'Karachi Hip-Hop', subtitle: 'Talha Anjum, Hasan Raheem & new wave', query: 'Pakistani hip hop', cover: COVERS[2] },
      { id: 'pk-acoustic', title: 'Urdu Acoustic', subtitle: 'Soft melodies for calm nights', query: 'Atif Aslam acoustic Urdu', cover: COVERS[3] },
    ],
    madeForYou: [
      { id: 'daily-mix-1', title: 'Daily Mix 1', subtitle: 'Atif Aslam, Ali Sethi & Urdu pop', query: 'Atif Aslam Ali Sethi', cover: COVERS[0] },
      { id: 'daily-mix-2', title: 'Daily Mix 2', subtitle: 'Pakistani hip-hop & indie', query: 'Talha Anjum Hasan Raheem', cover: COVERS[1] },
      { id: 'discover-weekly', title: 'Discover Weekly', subtitle: 'Fresh Urdu & Coke Studio gems', query: 'Coke Studio Pakistan new', cover: COVERS[2] },
      { id: 'release-radar', title: 'Release Radar', subtitle: 'Latest Pakistani releases', query: 'new Pakistani songs 2025', cover: COVERS[3] },
      { id: 'daylist', title: 'Daylist', subtitle: 'Matches your vibe through the day', query: 'Urdu chill acoustic songs', cover: COVERS[0] },
      { id: 'blend', title: 'Blend Mix', subtitle: 'Shared Pakistan favorites', query: 'Pakistan top hits', cover: COVERS[2] },
    ],
    daylist: {
      morning: { title: 'Morning Ghazal & Tea', query: 'soft Urdu ghazal morning' },
      midday: { title: 'Midday Indie Groove', query: 'Pakistani indie pop chill' },
      evening: { title: 'Evening Coke Studio', query: 'Coke Studio favorites' },
      night: { title: 'Late Night Sufi', query: 'Sufi qawwali late night' },
    },
    aiPlaylistPrompts: ['Late night Urdu romantic songs', 'Coke Studio classics', 'Pakistani hip-hop drive', 'Calm Sufi & ghazal evening'],
    blendPlaceholder: "Friend's favorite artist (e.g., Atif Aslam, Ali Sethi)",
    searchPlaceholderHint: 'Search any song worldwide — recommendations stay set to Pakistan',
  },
  jp: {
    code: 'jp',
    name: 'Japan',
    shortLabel: 'JP',
    itunesCountry: 'jp',
    radioCountry: 'Japan',
    radioDefaultTag: 'jpop',
    radioGenres: ['All', 'J-Pop', 'City Pop', 'Anime', 'Jazz', 'Ambient', 'Electronic', 'Rock'],
    radioBuilderSeed: 'City Pop',
    radioBuilderMood: 'Midnight',
    aiLanguageHint: 'Japanese (J-Pop, City Pop, J-Rock, Anime OST, Japanese Jazz)',
    trendingQueries: ['J-Pop hits 2025', 'Japan top songs', 'City Pop Japan'],
    albumQuery: 'J-Pop album',
    releaseQuery: 'new J-Pop 2025',
    podcastQuery: 'Japan podcast culture',
    audiobookQuery: 'Japanese audiobook',
    trendingSearches: ['YOASOBI', 'Fujii Kaze', 'Kenshi Yonezu', 'Ado', 'Official Hige Dandism', 'Tatsuro Yamashita', 'Nujabes', 'Joe Hisaishi'],
    personalizedFallback: ['YOASOBI', 'Fujii Kaze', 'Kenshi Yonezu', 'Nujabes'],
    genreChips: ['J-Pop', 'City Pop', 'J-Rock', 'Anime', 'Japanese Jazz', 'Lo-Fi', 'Ambient', 'Electronic'],
    moodQueries: { Chill: 'Japanese city pop chill', Happy: 'upbeat J-Pop hits', Sad: 'emotional J-Pop ballad', Party: 'J-Pop dance anime hits', Workout: 'J-Rock high energy', Sleep: 'Joe Hisaishi calm piano', 'Road Trip': 'Tokyo midnight city pop', Focus: 'Nujabes lofi instrumental' },
    browseCategories: [
      { label: 'J-Pop', query: 'J-Pop hits', bg: 'from-pink-500/85 to-rose-700/85' },
      { label: 'City Pop', query: 'Japanese city pop', bg: 'from-cyan-500/85 to-blue-700/85' },
      { label: 'J-Rock', query: 'Japanese rock hits', bg: 'from-orange-600/85 to-red-800/85' },
      { label: 'Anime OST', query: 'Anime soundtrack hits', bg: 'from-indigo-500/85 to-violet-700/85' },
      { label: 'Tokyo Lo-Fi', query: 'Nujabes Japanese lofi', bg: 'from-emerald-500/85 to-teal-700/85' },
      { label: 'Japanese Jazz', query: 'Japanese jazz smooth', bg: 'from-purple-500/85 to-indigo-800/85' },
    ],
    featuredCollections: [
      { id: 'jp-city', title: 'Tokyo Midnight', subtitle: 'Classic City Pop & neon night grooves', query: 'Tokyo city pop', cover: COVERS[0] },
      { id: 'jp-lofi', title: 'Shibuya Chill', subtitle: 'Nujabes, jazzhop & rainy café beats', query: 'Nujabes jazzhop', cover: COVERS[1] },
      { id: 'jp-jpop', title: 'J-Pop Hits', subtitle: 'YOASOBI, Fujii Kaze & chart toppers', query: 'YOASOBI Fujii Kaze', cover: COVERS[2] },
      { id: 'jp-piano', title: 'Ghibli Calm', subtitle: 'Atmospheric piano & film scores', query: 'Joe Hisaishi piano', cover: COVERS[3] },
    ],
    madeForYou: [
      { id: 'daily-mix-1', title: 'Daily Mix 1', subtitle: 'YOASOBI, Fujii Kaze & J-Pop', query: 'YOASOBI Fujii Kaze Ado', cover: COVERS[0] },
      { id: 'daily-mix-2', title: 'Daily Mix 2', subtitle: '80s City Pop & modern funk', query: 'Tatsuro Yamashita Anri city pop', cover: COVERS[1] },
      { id: 'discover-weekly', title: 'Discover Weekly', subtitle: 'Fresh J-Indie & Tokyo sounds', query: 'Kenshi Yonezu King Gnu', cover: COVERS[2] },
      { id: 'release-radar', title: 'Release Radar', subtitle: 'New Japanese releases', query: 'new J-Pop releases 2025', cover: COVERS[3] },
      { id: 'daylist', title: 'Daylist', subtitle: 'Japanese moods for this hour', query: 'Japanese chill city pop', cover: COVERS[0] },
      { id: 'blend', title: 'Blend Mix', subtitle: 'Japan favorites to share', query: 'Japan top hits J-Pop', cover: COVERS[2] },
    ],
    daylist: {
      morning: { title: 'Morning Kyoto Café', query: 'Japanese acoustic morning' },
      midday: { title: 'Midday Tokyo Focus', query: 'Nujabes instrumental chill' },
      evening: { title: 'Sunset City Pop', query: 'Japanese city pop sunset' },
      night: { title: 'Late Night Shinjuku', query: 'late night Japanese ambient jazz' },
    },
    aiPlaylistPrompts: ['Tokyo midnight city pop drive', 'Relaxing Studio Ghibli piano', 'Energetic J-Rock morning', 'Japanese lo-fi study'],
    blendPlaceholder: "Friend's favorite artist (e.g., YOASOBI, Fujii Kaze)",
    searchPlaceholderHint: 'Search any song worldwide — recommendations stay set to Japan',
  },
  kr: {
    code: 'kr',
    name: 'South Korea',
    shortLabel: 'KR',
    itunesCountry: 'kr',
    radioCountry: 'South Korea',
    radioDefaultTag: 'kpop',
    radioGenres: ['All', 'K-Pop', 'Pop', 'R&B', 'Hip Hop', 'Ballad', 'Indie', 'Ambient'],
    radioBuilderSeed: 'K-Pop',
    radioBuilderMood: 'Evening',
    aiLanguageHint: 'Korean (K-Pop, K-R&B, K-Indie, Korean Ballad, K-Hip-Hop)',
    trendingQueries: ['K-Pop hits 2025', 'Korean top songs', 'K-R&B chill'],
    albumQuery: 'K-Pop album',
    releaseQuery: 'new K-Pop 2025',
    podcastQuery: 'Korea podcast',
    audiobookQuery: 'Korean audiobook',
    trendingSearches: ['IU', 'NewJeans', 'BTS', 'Jungkook', 'aespa', 'BLACKPINK', 'Crush', 'DEAN'],
    personalizedFallback: ['IU', 'NewJeans', 'DEAN', 'Crush'],
    genreChips: ['K-Pop', 'K-R&B', 'K-Indie', 'K-Hip-Hop', 'Ballad', 'Pop', 'OST'],
    moodQueries: { Chill: 'K-R&B chill songs', Happy: 'upbeat K-Pop hits', Sad: 'Korean emotional ballads', Party: 'K-Pop dance party', Workout: 'K-Pop workout energy', Sleep: 'soft Korean piano ballad', 'Road Trip': 'Korean road trip indie', Focus: 'Korean study lofi' },
    browseCategories: [
      { label: 'K-Pop', query: 'K-Pop hits 2025', bg: 'from-pink-500/85 to-fuchsia-600/85' },
      { label: 'K-R&B', query: 'Korean R&B DEAN Crush', bg: 'from-purple-500/85 to-indigo-800/85' },
      { label: 'K-Indie', query: 'Korean indie chill', bg: 'from-emerald-500/85 to-teal-700/85' },
      { label: 'K-Drama OST', query: 'Korean drama OST', bg: 'from-rose-500/85 to-orange-600/85' },
      { label: 'K-Hip-Hop', query: 'Korean hip hop', bg: 'from-amber-500/85 to-orange-700/85' },
      { label: 'Ballad', query: 'IU Korean ballad', bg: 'from-sky-500/85 to-indigo-700/85' },
    ],
    featuredCollections: [
      { id: 'kr-kpop', title: 'Seoul Charts', subtitle: 'NewJeans, aespa & trending K-Pop', query: 'K-Pop trending 2025', cover: COVERS[0] },
      { id: 'kr-rnb', title: 'K-R&B Nights', subtitle: 'DEAN, Crush & smooth Seoul grooves', query: 'Korean R&B chill', cover: COVERS[1] },
      { id: 'kr-indie', title: 'Hongdae Indie', subtitle: 'Warm Korean indie & acoustic gems', query: 'Korean indie acoustic', cover: COVERS[2] },
      { id: 'kr-ost', title: 'K-Drama Moods', subtitle: 'Iconic OSTs & heartfelt ballads', query: 'K-Drama OST ballad', cover: COVERS[3] },
    ],
    madeForYou: [
      { id: 'daily-mix-1', title: 'Daily Mix 1', subtitle: 'K-Pop hits & fresh releases', query: 'NewJeans aespa IU', cover: COVERS[0] },
      { id: 'daily-mix-2', title: 'Daily Mix 2', subtitle: 'K-R&B & late-night Seoul', query: 'DEAN Crush Heize', cover: COVERS[1] },
      { id: 'discover-weekly', title: 'Discover Weekly', subtitle: 'Fresh K-Indie picks', query: 'Korean indie 2025', cover: COVERS[2] },
      { id: 'release-radar', title: 'Release Radar', subtitle: 'New Korean drops', query: 'new K-Pop 2025', cover: COVERS[3] },
      { id: 'daylist', title: 'Daylist', subtitle: 'Korean vibes for this hour', query: 'K-R&B chill evening', cover: COVERS[0] },
      { id: 'blend', title: 'Blend Mix', subtitle: 'Korea favorites to share', query: 'Korea top hits K-Pop', cover: COVERS[2] },
    ],
    daylist: {
      morning: { title: 'Morning Seoul Café', query: 'Korean acoustic indie morning' },
      midday: { title: 'Midday K-R&B', query: 'Korean R&B chill' },
      evening: { title: 'Sunset K-Pop Groove', query: 'K-Pop feel good hits' },
      night: { title: 'Late Night Ballads', query: 'Korean ballad late night' },
    },
    aiPlaylistPrompts: ['Late night K-R&B Seoul vibe', 'Energetic K-Pop workout', 'Emotional K-Drama OSTs', 'Soft Korean café study'],
    blendPlaceholder: "Friend's favorite artist (e.g., IU, NewJeans)",
    searchPlaceholderHint: 'Search any song worldwide — recommendations stay set to South Korea',
  },
  tr: {
    code: 'tr',
    name: 'Türkiye',
    shortLabel: 'TR',
    itunesCountry: 'tr',
    radioCountry: 'Turkey',
    radioDefaultTag: 'turkish',
    radioGenres: ['All', 'Turkish', 'Pop', 'Rock', 'Arabesk', 'Folk', 'Electronic', 'Ambient'],
    radioBuilderSeed: 'Turkish Pop',
    radioBuilderMood: 'Evening',
    aiLanguageHint: 'Turkish (Türkçe Pop, Anadolu Rock, Turkish Rap, Arabesk, Indie)',
    trendingQueries: ['Türkçe pop hits 2025', 'Turkey top songs', 'Türkçe rap'],
    albumQuery: 'Türkçe albüm 2025',
    releaseQuery: 'yeni Türkçe şarkılar 2025',
    podcastQuery: 'Türkiye Türkçe podcast',
    audiobookQuery: 'Turkish audiobook',
    trendingSearches: ['Mabel Matiz', 'Sezen Aksu', 'Tarkan', 'Ezhel', 'Mor ve Ötesi', 'Duman', 'Simge', 'Semicenk'],
    personalizedFallback: ['Mabel Matiz', 'Sezen Aksu', 'Tarkan', 'Duman'],
    genreChips: ['Türkçe Pop', 'Türkçe Rap', 'Anadolu Rock', 'Türkçe Alternatif', 'Arabesk', 'Akustik'],
    moodQueries: { Chill: 'Türkçe akustik sakin', Happy: 'hareketli Türkçe pop', Sad: 'duygusal Türkçe şarkılar', Party: 'Türkçe club pop hits', Workout: 'Türkçe rap antrenman', Sleep: 'sakin enstrümantal', 'Road Trip': 'Türkçe yol şarkıları', Focus: 'enstrümantal odak' },
    browseCategories: [
      { label: 'Türkçe Pop', query: 'Türkçe pop hits', bg: 'from-rose-500/85 to-red-700/85' },
      { label: 'Türkçe Rap', query: 'Türkçe rap hits', bg: 'from-amber-500/85 to-orange-700/85' },
      { label: 'Anadolu Rock', query: 'Anadolu rock Duman', bg: 'from-orange-600/85 to-red-800/85' },
      { label: 'Akustik', query: 'Türkçe akustik şarkılar', bg: 'from-emerald-500/85 to-teal-700/85' },
    ],
    featuredCollections: [
      { id: 'tr-pop', title: 'İstanbul Pop', subtitle: 'Tarkan, Mabel Matiz & Türkçe hitler', query: 'Türkçe pop hits', cover: COVERS[0] },
      { id: 'tr-rock', title: 'Anadolu Rock', subtitle: 'Duman, Mor ve Ötesi & klasikler', query: 'Anadolu rock', cover: COVERS[1] },
      { id: 'tr-rap', title: 'Türkçe Rap', subtitle: 'Yeni nesil & yüksek tempo', query: 'Türkçe rap', cover: COVERS[2] },
      { id: 'tr-calm', title: 'Gece Akustik', subtitle: 'Sakin melodiler & gece havası', query: 'Türkçe akustik gece', cover: COVERS[3] },
    ],
    madeForYou: [
      { id: 'daily-mix-1', title: 'Daily Mix 1', subtitle: 'Türkçe pop favorileri', query: 'Mabel Matiz Sezen Aksu Tarkan', cover: COVERS[0] },
      { id: 'daily-mix-2', title: 'Daily Mix 2', subtitle: 'Türkçe rock & alternatif', query: 'Duman Mor ve Ötesi Madrigal', cover: COVERS[1] },
      { id: 'discover-weekly', title: 'Discover Weekly', subtitle: 'Yeni Türkçe keşifler', query: 'Türkçe alternatif indie', cover: COVERS[2] },
      { id: 'release-radar', title: 'Release Radar', subtitle: 'Yeni Türkçe çıkanlar', query: 'yeni Türkçe şarkılar 2025', cover: COVERS[3] },
      { id: 'daylist', title: 'Daylist', subtitle: 'Günün saatine uygun Türkçe seçki', query: 'Türkçe akustik akşam', cover: COVERS[0] },
      { id: 'blend', title: 'Blend Mix', subtitle: 'Ortak Türkiye favorileri', query: 'Turkey top hits Türkçe', cover: COVERS[2] },
    ],
    daylist: {
      morning: { title: 'Sabah Akustik', query: 'Türkçe akustik sabah' },
      midday: { title: 'Öğle Pop', query: 'Türkçe pop hareketli' },
      evening: { title: 'Gün Batımı İstanbul', query: 'Türkçe alternatif akşam' },
      night: { title: 'Gece Yolculuğu', query: 'duygusal Türkçe gece' },
    },
    aiPlaylistPrompts: ['Gece yolculuğu Türkçe şarkılar', 'Hareketli Türkçe pop', 'Duygusal Türkçe akustik', 'Anadolu rock klasikleri'],
    blendPlaceholder: "Arkadaşının favori sanatçısı (örn. Duman, Mabel Matiz)",
    searchPlaceholderHint: 'Search any song worldwide — recommendations stay set to Türkiye',
  },
  de: {
    code: 'de',
    name: 'Germany',
    shortLabel: 'DE',
    itunesCountry: 'de',
    radioCountry: 'Germany',
    radioDefaultTag: 'pop',
    radioGenres: ['All', 'Pop', 'Techno', 'Electronic', 'Rock', 'Hip Hop', 'Jazz', 'Classical'],
    radioBuilderSeed: 'Berlin Techno',
    radioBuilderMood: 'Night',
    aiLanguageHint: 'German (Deutschpop, Deutschrap, Berlin Electronic, Indie)',
    trendingQueries: ['Deutschpop hits 2025', 'Germany top songs', 'Deutschrap'],
    albumQuery: 'Germany top albums 2025',
    releaseQuery: 'neue deutsche Musik 2025',
    podcastQuery: 'Deutschland Podcast',
    audiobookQuery: 'German Hörbuch bestseller',
    trendingSearches: ['Cro', 'Apache 207', 'Kraftwerk', 'Rammstein', 'AnnenMayKantereit', 'Nina Chuba', 'Paul Kalkbrenner', 'Silbermond'],
    personalizedFallback: ['Cro', 'AnnenMayKantereit', 'Apache 207', 'Nina Chuba'],
    genreChips: ['Deutschpop', 'Deutschrap', 'Techno', 'Electronic', 'Indie', 'Rock', 'Schlager'],
    moodQueries: { Chill: 'German indie chill', Happy: 'Deutschpop gute Laune', Sad: 'emotionale deutsche Lieder', Party: 'Berlin Techno House', Workout: 'Deutschrap workout', Sleep: 'ambient piano calm', 'Road Trip': 'deutsche Roadtrip Songs', Focus: 'minimal techno focus' },
    browseCategories: [
      { label: 'Deutschpop', query: 'Deutschpop hits', bg: 'from-pink-500/85 to-rose-700/85' },
      { label: 'Deutschrap', query: 'Deutschrap hits', bg: 'from-amber-500/85 to-orange-700/85' },
      { label: 'Berlin Techno', query: 'Berlin techno electronic', bg: 'from-slate-600/85 to-zinc-800/85' },
      { label: 'Indie DE', query: 'AnnenMayKantereit indie', bg: 'from-emerald-500/85 to-teal-700/85' },
    ],
    featuredCollections: [
      { id: 'de-berlin', title: 'Berlin Midnight', subtitle: 'Techno, minimal & club energy', query: 'Berlin electronic techno', cover: COVERS[0] },
      { id: 'de-pop', title: 'Deutschpop Hits', subtitle: 'Cro, Nina Chuba & radio favorites', query: 'Deutschpop hits', cover: COVERS[1] },
      { id: 'de-rap', title: 'Deutschrap Pulse', subtitle: 'Apache 207 & top street tracks', query: 'Deutschrap hits', cover: COVERS[2] },
      { id: 'de-indie', title: 'Rhein Chill', subtitle: 'Warm German indie & acoustic', query: 'AnnenMayKantereit acoustic', cover: COVERS[3] },
    ],
    madeForYou: [
      { id: 'daily-mix-1', title: 'Daily Mix 1', subtitle: 'Deutschpop & German Indie', query: 'Cro AnnenMayKantereit Nina Chuba', cover: COVERS[0] },
      { id: 'daily-mix-2', title: 'Daily Mix 2', subtitle: 'Deutschrap & Club', query: 'Apache 207 Kontra K', cover: COVERS[1] },
      { id: 'discover-weekly', title: 'Discover Weekly', subtitle: 'Fresh German discoveries', query: 'German indie pop 2025', cover: COVERS[2] },
      { id: 'release-radar', title: 'Release Radar', subtitle: 'New Germany releases', query: 'neue deutsche Musik 2025', cover: COVERS[3] },
      { id: 'daylist', title: 'Daylist', subtitle: 'Germany vibes for this hour', query: 'German chill indie', cover: COVERS[0] },
      { id: 'blend', title: 'Blend Mix', subtitle: 'Top Germany favorites', query: 'Germany top hits 2025', cover: COVERS[2] },
    ],
    daylist: {
      morning: { title: 'Morning Acoustic DE', query: 'German acoustic morning' },
      midday: { title: 'Midday Berlin Chill', query: 'minimal electronic chill' },
      evening: { title: 'Evening Deutschpop', query: 'Deutschpop evening' },
      night: { title: 'Late Night Techno', query: 'Berlin ambient techno night' },
    },
    aiPlaylistPrompts: ['Berlin late-night techno', 'Relaxing German indie evening', 'Energetic Deutschrap workout', 'Deutschpop road trip'],
    blendPlaceholder: "Friend's favorite artist (e.g., Cro, Apache 207)",
    searchPlaceholderHint: 'Search any song worldwide — recommendations stay set to Germany',
  },
  global: {
    code: 'global',
    name: 'Global',
    shortLabel: 'GL',
    itunesCountry: undefined,
    radioCountry: undefined,
    radioDefaultTag: 'ambient',
    radioGenres: ['All', 'Pop', 'Jazz', 'Ambient', 'Electronic', 'Rock', 'Lo-Fi', 'Classical', 'Hip Hop'],
    radioBuilderSeed: 'Downtempo Electronic',
    radioBuilderMood: 'Late Night',
    aiLanguageHint: 'a diverse global mix across popular international artists and languages',
    trendingQueries: ['popular music 2025', 'global top hits 2025'],
    albumQuery: 'top albums 2025',
    releaseQuery: 'new releases music 2025',
    podcastQuery: 'music technology culture podcast',
    audiobookQuery: 'bestseller fiction biography audiobook',
    trendingSearches: ['Arijit Singh', 'Daft Punk', 'Tame Impala', 'Billie Eilish', 'The Weeknd', 'Nujabes', 'Khruangbin', 'Pritam'],
    personalizedFallback: ['Daft Punk', 'Arijit Singh', 'Tame Impala', 'Khruangbin'],
    genreChips: ['Pop', 'Bollywood', 'Punjabi', 'Hip-Hop', 'R&B', 'Rock', 'Electronic', 'Jazz', 'Classical'],
    moodQueries: { Chill: 'chill playlist', Happy: 'happy upbeat music', Sad: 'sad emotional songs', Party: 'party dance hits', Workout: 'workout high energy', Sleep: 'sleep ambient music', 'Road Trip': 'road trip playlist', Focus: 'deep focus instrumental' },
    browseCategories: [
      { label: 'Bollywood', query: 'Bollywood hits', bg: 'from-rose-500/80 to-orange-600/80' },
      { label: 'Pop', query: 'Pop hits 2025', bg: 'from-pink-500/80 to-fuchsia-600/80' },
      { label: 'Hip-Hop', query: 'Hip Hop rap', bg: 'from-amber-500/80 to-orange-700/80' },
      { label: 'Electronic', query: 'Electronic synthwave', bg: 'from-cyan-500/80 to-blue-700/80' },
      { label: 'Indie', query: 'Indie rock chill', bg: 'from-emerald-500/80 to-teal-700/80' },
      { label: 'Lo-Fi', query: 'Lo-fi beats study', bg: 'from-indigo-500/80 to-violet-700/80' },
      { label: 'Workout', query: 'Workout high energy', bg: 'from-lime-500/80 to-green-700/80' },
      { label: 'Romantic', query: 'Romantic acoustic love', bg: 'from-red-500/80 to-rose-700/80' },
      { label: 'Focus', query: 'Deep focus instrumental', bg: 'from-sky-500/80 to-indigo-700/80' },
      { label: 'Late Night', query: 'Late night ambient', bg: 'from-slate-600/80 to-zinc-800/80' },
      { label: 'Rock', query: 'Classic rock anthems', bg: 'from-orange-600/80 to-red-800/80' },
      { label: 'Jazz', query: 'Modern jazz smooth', bg: 'from-purple-500/80 to-indigo-800/80' },
    ],
    featuredCollections: FEATURED_COLLECTIONS,
    madeForYou: [
      { id: 'daily-mix-1', title: 'Daily Mix 1', subtitle: 'Indie, electronic & warm late-night cuts', query: 'Tame Impala electronic indie', cover: COVERS[0] },
      { id: 'daily-mix-2', title: 'Daily Mix 2', subtitle: 'Hindi & global pop essentials', query: 'Arijit Singh Pritam pop hits', cover: COVERS[1] },
      { id: 'discover-weekly', title: 'Discover Weekly', subtitle: 'Fresh picks tailored to your listening', query: 'Khruangbin Bonobo Tycho', cover: COVERS[2] },
      { id: 'release-radar', title: 'Release Radar', subtitle: 'New drops & trending studio singles', query: 'new music releases 2025', cover: COVERS[3] },
      { id: 'daylist', title: 'Daylist', subtitle: 'Changes with your mood throughout the day', query: 'chill acoustic evening groove', cover: COVERS[0] },
      { id: 'blend', title: 'Blend Mix', subtitle: 'Combined favorites for shared listening', query: 'global pop indie hits', cover: COVERS[2] },
    ],
    daylist: {
      morning: { title: 'Morning Acoustic Daylist', query: 'morning acoustic indie coffee' },
      midday: { title: 'Midday Focus Daylist', query: 'afternoon chill electronic focus' },
      evening: { title: 'Golden Hour Daylist', query: 'sunset indie pop soul groove' },
      night: { title: 'Late Night Velvet Daylist', query: 'late night ambient slow songs' },
    },
    aiPlaylistPrompts: ['Relaxing night music', 'Energetic morning music', 'Emotional songs', 'Study concentration music', 'Travel playlist', 'Late-night lo-fi drive'],
    blendPlaceholder: "Friend's favorite artist or genre (e.g., Coldplay, Punjabi pop)",
    searchPlaceholderHint: 'Search songs, artists, albums, podcasts, or lyrics…',
  },
};

export const REGION_LIST: RegionConfig[] = [
  REGION_CONFIGS.in,
  REGION_CONFIGS.us,
  REGION_CONFIGS.gb,
  REGION_CONFIGS.pk,
  REGION_CONFIGS.jp,
  REGION_CONFIGS.kr,
  REGION_CONFIGS.tr,
  REGION_CONFIGS.de,
  REGION_CONFIGS.global,
];

export function getRegionConfig(code?: string): RegionConfig {
  if (code && code in REGION_CONFIGS) {
    return REGION_CONFIGS[code as RegionCode];
  }
  return REGION_CONFIGS.in;
}

export function detectUserRegion(): RegionCode {
  try {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();
    if (tz.includes('kolkata') || tz.includes('calcutta') || tz.includes('india')) return 'in';
    if (tz.includes('karachi')) return 'pk';
    if (tz.includes('tokyo')) return 'jp';
    if (tz.includes('seoul')) return 'kr';
    if (tz.includes('istanbul')) return 'tr';
    if (tz.includes('berlin') || tz.includes('busingen')) return 'de';
    if (tz.includes('london')) return 'gb';
  } catch {
    // ignore Intl failures
  }

  try {
    const langs = navigator.languages?.length
      ? navigator.languages
      : [navigator.language || ''];
    for (const raw of langs) {
      const l = raw.toLowerCase();
      if (
        l.endsWith('-in') ||
        l.startsWith('hi') ||
        l.startsWith('pa') ||
        l.startsWith('ta') ||
        l.startsWith('te') ||
        l.startsWith('bn-in') ||
        l.startsWith('mr') ||
        l.startsWith('gu') ||
        l.startsWith('kn') ||
        l.startsWith('ml')
      ) {
        return 'in';
      }
      if (l.endsWith('-pk') || l.startsWith('ur')) return 'pk';
      if (l.endsWith('-jp') || l.startsWith('ja')) return 'jp';
      if (l.endsWith('-kr') || l.startsWith('ko')) return 'kr';
      if (l.endsWith('-tr') || l.startsWith('tr')) return 'tr';
      if (l.endsWith('-de') || l.startsWith('de')) return 'de';
      if (l.endsWith('-gb')) return 'gb';
    }
  } catch {
    // ignore navigator failures
  }

  // Default to India when browser timezone/locale is ambiguous (e.g., generic en-US or cloud preview);
  // server-side CDN geo headers (/api/region) still switch real visitors in other countries automatically.
  return 'in';
}

export function getDaylistForRegion(region: RegionConfig): { title: string; query: string } {
  const hour = new Date().getHours();
  if (hour < 11) return region.daylist.morning;
  if (hour < 16) return region.daylist.midday;
  if (hour < 21) return region.daylist.evening;
  return region.daylist.night;
}
