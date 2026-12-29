export type NavView =
  | 'home'
  | 'search'
  | 'library'
  | 'artist'
  | 'album'
  | 'profile'
  | 'settings'
  | 'notifications'
  | 'ai'
  | 'social'
  | 'wrapped';

export type AudioQuality = 'auto' | 'low' | 'normal' | 'high' | 'very_high' | 'lossless';

export type SongLanguage =
  | 'hindi'
  | 'punjabi'
  | 'bhojpuri'
  | 'tamil'
  | 'telugu'
  | 'urdu'
  | 'english'
  | 'japanese'
  | 'korean'
  | 'turkish'
  | 'german'
  | 'spanish'
  | 'unknown';

export type SongMood =
  | 'romantic'
  | 'energetic'
  | 'sad'
  | 'chill'
  | 'party'
  | 'devotional'
  | 'focus'
  | 'happy'
  | 'nostalgic'
  | 'unknown';

export type VocalType = 'male' | 'female' | 'duet' | 'group' | 'instrumental' | 'unknown';

export type MetadataSource = 'verified' | 'catalog' | 'inferred' | 'unknown';

export type ThemeId =
  | 'obsidian'
  | 'midnight'
  | 'crimson'
  | 'amber'
  | 'slate'
  | 'daylight';

export type RegionCode =
  | 'in'
  | 'us'
  | 'gb'
  | 'pk'
  | 'jp'
  | 'kr'
  | 'tr'
  | 'de'
  | 'global';

export type LanguageCode =
  | 'en'
  | 'tr'
  | 'de'
  | 'es'
  | 'fr'
  | 'pt'
  | 'ru'
  | 'uk'
  | 'id'
  | 'ja'
  | 'ko'
  | 'zh';

export type VisualizerMode = 'spectrum' | 'ring' | 'wave' | 'aurora';

export type RepeatMode = 'off' | 'all' | 'one';

export type TrackSource = 'catalog' | 'audius' | 'local' | 'radio' | 'imported';

export interface VideoCandidate {
  videoId: string;
  title: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  artworkUrl?: string;
  audioUrl?: string;
  youtubeVideoId?: string;
  isFullTrack?: boolean;
  duration: number; // seconds
  year?: number;
  genre?: string;
  subgenre?: string;
  language?: SongLanguage;
  languageConfidence?: number; // 0..1
  mood?: SongMood;
  bpm: number;
  keyCamelot: string; // e.g., "8A"
  keyStandard: string; // e.g., "A min"
  energy: number; // 0..100
  danceability?: number; // 0..1
  acousticness?: number; // 0..1
  vocalType?: VocalType;
  musicalStyle?: string;
  popularity?: number; // 0..100
  metadataSource?: MetadataSource;
  source: TrackSource;
  addedAt: number;
  explicit?: boolean;
  externalUrl?: string;
  isLiveStream?: boolean;
  country?: string;
  bitrate?: number;
}

export interface AlbumSummary {
  id: string;
  title: string;
  artist: string;
  artworkUrl?: string;
  year?: number;
  genre?: string;
  trackCount?: number;
  savedAt: number;
}

export interface ArtistSummary {
  id: string;
  name: string;
  genre?: string;
  artworkUrl?: string;
  followedAt: number;
}

export interface PlaylistFolder {
  id: string;
  name: string;
  createdAt: number;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl?: string;
  trackIds: string[];
  folderId?: string;
  pinned?: boolean;
  collaborative?: boolean;
  isPublic?: boolean;
  mixMode?: boolean;
  creator?: string;
  createdAt: number;
  updatedAt: number;
}

export type SmartRuleField =
  | 'liked'
  | 'playCount'
  | 'bpm'
  | 'keyCamelot'
  | 'genre'
  | 'duration'
  | 'energy'
  | 'source';

export type SmartRuleOperator =
  | 'is'
  | 'contains'
  | 'gt'
  | 'lt'
  | 'between';

export interface SmartRule {
  id: string;
  field: SmartRuleField;
  operator: SmartRuleOperator;
  value: string;
  valueMax?: string;
}

export interface SmartPlaylist {
  id: string;
  name: string;
  description: string;
  match: 'all' | 'any';
  rules: SmartRule[];
  createdAt: number;
}

export interface QueueSlot {
  id: string;
  name: string;
  trackIds: string[];
  currentIndex: number;
  shuffle: boolean;
  repeat: RepeatMode;
}

export interface PlayEvent {
  trackId: string;
  title: string;
  artist: string;
  genre: string;
  subgenre?: string;
  language?: SongLanguage;
  mood?: SongMood;
  bpm: number;
  keyCamelot: string;
  listenedSeconds: number;
  duration?: number;
  completed?: boolean;
  skipped?: boolean;
  timestamp: number;
}

export interface SkipEvent {
  trackId: string;
  artist: string;
  genre: string;
  language: SongLanguage;
  mood: SongMood;
  seedLanguage?: SongLanguage;
  playedSeconds: number;
  duration: number;
  timestamp: number;
}

export interface OnboardingPreferences {
  languages: SongLanguage[];
  genres: string[];
  moods: SongMood[];
  completed?: boolean;
}

export interface RecommendationWeights {
  musicalSimilarity: number; // default 0.30
  languageCompatibility: number; // default 0.20
  genreCompatibility: number; // default 0.15
  userPreferences: number; // default 0.15
  moodEnergy: number; // default 0.10
  artistDiscovery: number; // default 0.10
}

export interface RecommendationScoreBreakdown {
  musicalSimilarity: number;
  languageCompatibility: number;
  genreCompatibility: number;
  userPreferences: number;
  moodEnergy: number;
  artistDiscovery: number;
  collaborativeBoost: number;
  penalties: {
    languageMismatch: number;
    genreMismatch: number;
    titleCollision: number;
    duplicateOrVersion: number;
    repeatPenalty: number;
    skipPenalty: number;
    diversityPenalty: number;
  };
  rawWeighted: number;
  finalScore: number;
}

export interface RecommendationItem {
  track: Track;
  score: number;
  reason: string;
  strategy: 'content' | 'collaborative' | 'hybrid' | 'discovery' | 'cold_start';
  breakdown: RecommendationScoreBreakdown;
}

export type RecommendationMode =
  | 'similar'
  | 'autoplay'
  | 'discover_weekly'
  | 'daily_mix'
  | 'made_for_you'
  | 'trending_for_you'
  | 'mood';

export interface HomeShelfConfig {
  id: 'pinned' | 'featured' | 'trending' | 'recent' | 'radio';
  visible: boolean;
  order: number;
}

export interface LyricLine {
  time: number; // seconds
  text: string;
}

export interface BrandingConfig {
  appName: string;
  creatorName: string;
  tagline: string;
}

export interface AppSettings {
  theme: ThemeId;
  customAccent: string | null;
  language: LanguageCode;
  region: RegionCode;
  regionAutoDetect: boolean;
  uiScale: number; // 0.85..1.2
  compactRows: boolean;
  edgeLight: boolean;
  eqBands: number[]; // 10 bands in dB (-12..12)
  eqPreset: string;
  playbackSpeed: number; // 0.5..2.0
  normalizeVolume: boolean;
  gaplessPlayback: boolean;
  animatedCanvas: boolean;
  crossfadeSeconds: number; // 0..12
  autoplay: boolean;
  preferFullTracks: boolean;
  keyNotation: 'camelot' | 'standard';
  romanizeLyrics: boolean;
  streamingQuality: AudioQuality;
  wifiStreamingQuality: AudioQuality;
  mobileStreamingQuality: AudioQuality;
  downloadQuality: AudioQuality;
  downloadOnMobileData: boolean;
  losslessAudio: boolean;
  automix: boolean;
  monoAudio: boolean;
  audioBalance: number; // -1 (left) to 1 (right)
  explicitContent: boolean;
  podcastVideos: boolean;
  musicVideos: boolean;
  notificationsEnabled: boolean;
  notifNewMusic: boolean;
  notifNewReleases: boolean;
  notifPlaylistUpdates: boolean;
  notifArtistUpdates: boolean;
  notifPodcastUpdates: boolean;
  notifRecommendations: boolean;
  notifProductNews: boolean;
  notifSubscription: boolean;
  notifEmail: boolean;
  notifPush: boolean;
  privateSession: boolean;
  shareListeningActivity: boolean;
  showRecentArtists: boolean;
  publicPlaylistsByDefault: boolean;
  profileVisibility: 'public' | 'friends' | 'private';
  blockedUsers: string[];
  accountHandle: string;
  accountEmail: string;
  dataSaver: boolean;
  profileBio: string;
  avatarColor: string;
  visualizerMode: VisualizerMode;
  homeShelves: HomeShelfConfig[];
  branding: BrandingConfig;
}

export interface StoredState {
  tracks: Record<string, Track>;
  likedIds: string[];
  downloadedIds: string[];
  hiddenTrackIds: string[];
  excludedTasteTrackIds: string[];
  skipEvents: SkipEvent[];
  playlistAddedIds: string[];
  onboardingPreferences: OnboardingPreferences;
  playlists: Playlist[];
  folders: PlaylistFolder[];
  smartPlaylists: SmartPlaylist[];
  savedAlbums: AlbumSummary[];
  savedPodcasts: AlbumSummary[];
  savedAudiobooks: AlbumSummary[];
  followedArtists: ArtistSummary[];
  favoriteRadioIds: string[];
  recentSearches: string[];
  playCounts: Record<string, number>;
  playHistory: PlayEvent[];
  queues: QueueSlot[];
  activeQueueId: string;
  settings: AppSettings;
}
