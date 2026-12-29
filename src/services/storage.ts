import {
  DEFAULT_HOME_SHELVES,
  EQ_PRESETS,
  estimateTrackAudioMeta,
} from '../data/presets';
import { detectUserRegion } from '../data/regions';
import type {
  AppSettings,
  Playlist,
  SmartPlaylist,
  SmartRule,
  StoredState,
  Track,
} from '../types/music';

const STORAGE_KEY = 'sonora_player_state_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'obsidian',
  customAccent: null,
  language: 'en',
  region: detectUserRegion(),
  regionAutoDetect: true,
  uiScale: 1,
  compactRows: false,
  edgeLight: true,
  eqBands: [...EQ_PRESETS.Flat],
  eqPreset: 'Flat',
  playbackSpeed: 1,
  normalizeVolume: true,
  gaplessPlayback: true,
  animatedCanvas: true,
  crossfadeSeconds: 0,
  autoplay: true,
  preferFullTracks: true,
  keyNotation: 'camelot',
  romanizeLyrics: false,
  streamingQuality: 'auto',
  wifiStreamingQuality: 'very_high',
  mobileStreamingQuality: 'normal',
  downloadQuality: 'high',
  downloadOnMobileData: false,
  losslessAudio: false,
  automix: true,
  monoAudio: false,
  audioBalance: 0,
  explicitContent: true,
  podcastVideos: false,
  musicVideos: false,
  notificationsEnabled: true,
  notifNewMusic: true,
  notifNewReleases: true,
  notifPlaylistUpdates: true,
  notifArtistUpdates: true,
  notifPodcastUpdates: true,
  notifRecommendations: true,
  notifProductNews: false,
  notifSubscription: true,
  notifEmail: true,
  notifPush: true,
  privateSession: false,
  shareListeningActivity: true,
  showRecentArtists: true,
  publicPlaylistsByDefault: true,
  profileVisibility: 'public',
  blockedUsers: [],
  accountHandle: 'alok',
  accountEmail: 'alokkumar02012@gmail.com',
  dataSaver: false,
  profileBio: '',
  avatarColor: '#1db954',
  visualizerMode: 'aurora',
  homeShelves: DEFAULT_HOME_SHELVES,
  branding: {
    appName: 'Alok',
    creatorName: 'alokkumar02012@gmail.com',
    tagline: 'Simple music player · Synced lyrics',
  },
};

export const DEFAULT_SMART_PLAYLISTS: SmartPlaylist[] = [
  {
    id: 'sp-high-energy',
    name: 'High Energy Flow',
    description: 'Tracks at 118–150 BPM with energy above 60',
    match: 'all',
    rules: [
      { id: 'r1', field: 'bpm', operator: 'between', value: '118', valueMax: '150' },
      { id: 'r2', field: 'energy', operator: 'gt', value: '60' },
    ],
    createdAt: Date.now(),
  },
  {
    id: 'sp-fresh-likes',
    name: 'Fresh Favorites',
    description: 'Liked tracks played fewer than 10 times',
    match: 'all',
    rules: [
      { id: 'r3', field: 'liked', operator: 'is', value: 'true' },
      { id: 'r4', field: 'playCount', operator: 'lt', value: '10' },
    ],
    createdAt: Date.now(),
  },
  {
    id: 'sp-late-night',
    name: 'Late Night Tempo',
    description: 'Calm tracks under 108 BPM',
    match: 'all',
    rules: [{ id: 'r5', field: 'bpm', operator: 'lt', value: '108' }],
    createdAt: Date.now(),
  },
];

export function createInitialState(): StoredState {
  return {
    tracks: {},
    likedIds: [],
    downloadedIds: [],
    hiddenTrackIds: [],
    excludedTasteTrackIds: [],
    skipEvents: [],
    playlistAddedIds: [],
    onboardingPreferences: { languages: [], genres: [], moods: [], completed: false },
    playlists: [],
    folders: [],
    smartPlaylists: DEFAULT_SMART_PLAYLISTS,
    savedAlbums: [],
    savedPodcasts: [],
    savedAudiobooks: [],
    followedArtists: [],
    favoriteRadioIds: [],
    recentSearches: [],
    playCounts: {},
    playHistory: [],
    queues: [
      {
        id: 'q-main',
        name: 'Main Queue',
        trackIds: [],
        currentIndex: -1,
        shuffle: false,
        repeat: 'off',
      },
      {
        id: 'q-focus',
        name: 'Focus Session',
        trackIds: [],
        currentIndex: -1,
        shuffle: false,
        repeat: 'off',
      },
    ],
    activeQueueId: 'q-main',
    settings: DEFAULT_SETTINGS,
  };
}

export function loadState(): StoredState {
  const fallback = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredState>;

    // Strip ephemeral blob: URLs from local tracks after page reload
    const cleanedTracks: Record<string, Track> = {};
    if (parsed.tracks) {
      for (const [id, t] of Object.entries(parsed.tracks)) {
        if (t.audioUrl?.startsWith('blob:')) continue;
        cleanedTracks[id] = t;
      }
    }

    // App name, creator credit, and account identity are locked
    const lockedBranding = {
      appName: 'Alok',
      creatorName: 'alokkumar02012@gmail.com',
      tagline: 'Simple music player · Synced lyrics',
    };

    return {
      ...fallback,
      ...parsed,
      tracks: cleanedTracks,
      likedIds: Array.isArray(parsed.likedIds) ? parsed.likedIds : [],
      downloadedIds: Array.isArray(parsed.downloadedIds) ? parsed.downloadedIds : [],
      hiddenTrackIds: Array.isArray(parsed.hiddenTrackIds) ? parsed.hiddenTrackIds : [],
      excludedTasteTrackIds: Array.isArray(parsed.excludedTasteTrackIds) ? parsed.excludedTasteTrackIds : [],
      skipEvents: Array.isArray(parsed.skipEvents) ? parsed.skipEvents : [],
      playlistAddedIds: Array.isArray(parsed.playlistAddedIds) ? parsed.playlistAddedIds : [],
      onboardingPreferences:
        parsed.onboardingPreferences && typeof parsed.onboardingPreferences === 'object'
          ? {
              languages: Array.isArray(parsed.onboardingPreferences.languages) ? parsed.onboardingPreferences.languages : [],
              genres: Array.isArray(parsed.onboardingPreferences.genres) ? parsed.onboardingPreferences.genres : [],
              moods: Array.isArray(parsed.onboardingPreferences.moods) ? parsed.onboardingPreferences.moods : [],
              completed: Boolean(parsed.onboardingPreferences.completed),
            }
          : { languages: [], genres: [], moods: [], completed: false },
      playlists: Array.isArray(parsed.playlists) ? parsed.playlists : [],
      folders: Array.isArray(parsed.folders) ? parsed.folders : [],
      savedAlbums: Array.isArray(parsed.savedAlbums) ? parsed.savedAlbums : [],
      savedPodcasts: Array.isArray(parsed.savedPodcasts) ? parsed.savedPodcasts : [],
      savedAudiobooks: Array.isArray(parsed.savedAudiobooks) ? parsed.savedAudiobooks : [],
      followedArtists: Array.isArray(parsed.followedArtists) ? parsed.followedArtists : [],
      favoriteRadioIds: Array.isArray(parsed.favoriteRadioIds) ? parsed.favoriteRadioIds : [],
      recentSearches: Array.isArray(parsed.recentSearches) ? parsed.recentSearches : [],
      playCounts: parsed.playCounts && typeof parsed.playCounts === 'object' ? parsed.playCounts : {},
      playHistory: Array.isArray(parsed.playHistory) ? parsed.playHistory : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings || {}),
        preferFullTracks: parsed.settings?.preferFullTracks ?? true,
        gaplessPlayback: parsed.settings?.gaplessPlayback ?? true,
        animatedCanvas: parsed.settings?.animatedCanvas ?? true,
        streamingQuality: parsed.settings?.streamingQuality ?? 'auto',
        wifiStreamingQuality: parsed.settings?.wifiStreamingQuality ?? 'very_high',
        mobileStreamingQuality: parsed.settings?.mobileStreamingQuality ?? 'normal',
        downloadQuality: parsed.settings?.downloadQuality ?? 'high',
        downloadOnMobileData: parsed.settings?.downloadOnMobileData ?? false,
        losslessAudio: parsed.settings?.losslessAudio ?? false,
        automix: parsed.settings?.automix ?? true,
        monoAudio: parsed.settings?.monoAudio ?? false,
        audioBalance: typeof parsed.settings?.audioBalance === 'number' ? parsed.settings.audioBalance : 0,
        explicitContent: parsed.settings?.explicitContent ?? true,
        podcastVideos: parsed.settings?.podcastVideos ?? false,
        musicVideos: parsed.settings?.musicVideos ?? false,
        notificationsEnabled: parsed.settings?.notificationsEnabled ?? true,
        privateSession: parsed.settings?.privateSession ?? false,
        shareListeningActivity: parsed.settings?.shareListeningActivity ?? true,
        showRecentArtists: parsed.settings?.showRecentArtists ?? true,
        publicPlaylistsByDefault: parsed.settings?.publicPlaylistsByDefault ?? true,
        profileVisibility: parsed.settings?.profileVisibility ?? 'public',
        blockedUsers: Array.isArray(parsed.settings?.blockedUsers) ? parsed.settings.blockedUsers : [],
        accountHandle: 'alok',
        accountEmail: 'alokkumar02012@gmail.com',
        dataSaver: parsed.settings?.dataSaver ?? false,
        profileBio: typeof parsed.settings?.profileBio === 'string' ? parsed.settings.profileBio : '',
        avatarColor: typeof parsed.settings?.avatarColor === 'string' && parsed.settings.avatarColor ? parsed.settings.avatarColor : '#1db954',
        region: detectUserRegion(),
        regionAutoDetect: true,
        branding: lockedBranding,
        homeShelves:
          parsed.settings?.homeShelves?.length
            ? parsed.settings.homeShelves
            : DEFAULT_HOME_SHELVES,
      },
      queues:
        parsed.queues && parsed.queues.length > 0 ? parsed.queues : fallback.queues,
      smartPlaylists:
        parsed.smartPlaylists && parsed.smartPlaylists.length > 0
          ? parsed.smartPlaylists
          : DEFAULT_SMART_PLAYLISTS,
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: StoredState): void {
  try {
    const keepIds = new Set<string>();
    for (const id of state.likedIds) keepIds.add(id);
    for (const id of state.downloadedIds) keepIds.add(id);
    for (const pl of state.playlists) {
      for (const id of pl.trackIds) keepIds.add(id);
    }
    for (const q of state.queues) {
      for (const id of q.trackIds) keepIds.add(id);
    }
    for (const h of state.playHistory.slice(0, 120)) keepIds.add(h.trackId);

    const serializableTracks: Record<string, Track> = {};
    let extra = 0;
    for (const [id, t] of Object.entries(state.tracks)) {
      if (t.audioUrl?.startsWith('blob:')) continue;
      if (keepIds.has(id)) {
        serializableTracks[id] = t;
      } else if (extra < 80) {
        serializableTracks[id] = t;
        extra += 1;
      }
    }
    const payload: StoredState = {
      ...state,
      tracks: serializableTracks,
      playHistory: state.playHistory.slice(0, 300),
      skipEvents: state.skipEvents.slice(0, 200),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage quota exceeded or unavailable; fail silently
  }
}

export function evaluateSmartPlaylist(
  sp: SmartPlaylist,
  allTracks: Track[],
  likedSet: Set<string>,
  playCounts: Record<string, number>
): Track[] {
  if (sp.rules.length === 0) return [];
  const matchRule = (track: Track, rule: SmartRule): boolean => {
    const plays = playCounts[track.id] || 0;
    const isLiked = likedSet.has(track.id);
    const val = rule.value.trim().toLowerCase();
    const numVal = Number(rule.value);
    const numMax = Number(rule.valueMax ?? rule.value);

    switch (rule.field) {
      case 'liked':
        return isLiked === (val === 'true' || val === 'yes');
      case 'source':
        return track.source.toLowerCase() === val;
      case 'keyCamelot':
        return rule.operator === 'contains'
          ? track.keyCamelot.toLowerCase().includes(val) ||
              track.keyStandard.toLowerCase().includes(val)
          : track.keyCamelot.toLowerCase() === val ||
              track.keyStandard.toLowerCase() === val;
      case 'genre':
        return (track.genre || '').toLowerCase().includes(val);
      case 'playCount':
        if (rule.operator === 'gt') return plays > numVal;
        if (rule.operator === 'lt') return plays < numVal;
        if (rule.operator === 'between') return plays >= numVal && plays <= numMax;
        return plays === numVal;
      case 'bpm':
        if (rule.operator === 'gt') return track.bpm > numVal;
        if (rule.operator === 'lt') return track.bpm < numVal;
        if (rule.operator === 'between') return track.bpm >= numVal && track.bpm <= numMax;
        return track.bpm === numVal;
      case 'energy':
        if (rule.operator === 'gt') return track.energy > numVal;
        if (rule.operator === 'lt') return track.energy < numVal;
        if (rule.operator === 'between') return track.energy >= numVal && track.energy <= numMax;
        return track.energy === numVal;
      case 'duration':
        if (rule.operator === 'gt') return track.duration > numVal;
        if (rule.operator === 'lt') return track.duration < numVal;
        if (rule.operator === 'between') return track.duration >= numVal && track.duration <= numMax;
        return track.duration === numVal;
      default:
        return false;
    }
  };

  return allTracks.filter((track) =>
    track.source !== 'radio' &&
    (sp.match === 'all'
      ? sp.rules.every((r) => matchRule(track, r))
      : sp.rules.some((r) => matchRule(track, r)))
  );
}

// Playlist export helpers (M3U8, CSV, JSON)
export function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportPlaylist(
  playlist: Playlist,
  tracksMap: Record<string, Track>,
  format: 'm3u8' | 'csv' | 'json'
) {
  const list = playlist.trackIds.map((id) => tracksMap[id]).filter(Boolean);
  const safeName = playlist.name.replace(/[^\w-]+/g, '_').toLowerCase() || 'playlist';

  if (format === 'json') {
    downloadTextFile(
      `${safeName}.json`,
      JSON.stringify({ name: playlist.name, description: playlist.description, tracks: list }, null, 2),
      'application/json'
    );
    return;
  }
  if (format === 'csv') {
    const rows = [
      ['Title', 'Artist', 'Album', 'Genre', 'BPM', 'Key', 'Duration'].join(','),
      ...list.map((t) =>
        [t.title, t.artist, t.album, t.genre || '', t.bpm, t.keyCamelot, t.duration]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    downloadTextFile(`${safeName}.csv`, rows.join('\n'), 'text/csv;charset=utf-8');
    return;
  }
  const m3u = [
    '#EXTM3U',
    ...list.map((t) => `#EXTINF:${t.duration},${t.artist} - ${t.title}\n${t.audioUrl || t.externalUrl || ''}`),
  ].join('\n');
  downloadTextFile(`${safeName}.m3u8`, m3u, 'audio/x-mpegurl');
}

// Import Spotify JSON export (YourLibrary.json / Playlist1.json), JSON playlist, CSV, or M3U
export function parseImportedPlaylistFile(
  filename: string,
  text: string
): { name: string; tracks: Track[] } | null {
  const baseName = filename.replace(/\.[^.]+$/, '') || 'Imported Playlist';

  try {
    if (filename.toLowerCase().endsWith('.json')) {
      const json = JSON.parse(text);
      // Sonora / generic JSON export
      if (Array.isArray(json.tracks)) {
        const tracks: Track[] = json.tracks
          .filter((t: Record<string, unknown>) => t.title)
          .map((t: Record<string, unknown>, i: number) => {
            const title = String(t.title);
            const artist = String(t.artist || 'Unknown Artist');
            const meta = estimateTrackAudioMeta(`${artist}-${title}`);
            return {
              id: `imp-${Date.now()}-${i}`,
              title,
              artist,
              album: String(t.album || 'Imported'),
              duration: Number(t.duration) || 180,
              genre: String(t.genre || 'Imported'),
              artworkUrl: typeof t.artworkUrl === 'string' ? t.artworkUrl : undefined,
              audioUrl: typeof t.audioUrl === 'string' ? t.audioUrl : undefined,
              ...meta,
              source: 'imported',
              addedAt: Date.now(),
            };
          });
        return { name: String(json.name || baseName), tracks };
      }

      // Spotify YourLibrary.json format
      if (Array.isArray(json.tracks) || Array.isArray(json.playlists)) {
        const firstPl = Array.isArray(json.playlists) ? json.playlists[0] : null;
        if (firstPl && Array.isArray(firstPl.items)) {
          const tracks: Track[] = firstPl.items
            .map((entry: { track?: { trackName?: string; artistName?: string; albumName?: string } }, i: number) => {
              const t = entry.track;
              if (!t?.trackName) return null;
              const meta = estimateTrackAudioMeta(`${t.artistName}-${t.trackName}`);
              return {
                id: `sp-${Date.now()}-${i}`,
                title: t.trackName,
                artist: t.artistName || 'Unknown Artist',
                album: t.albumName || 'Spotify Import',
                duration: 180,
                genre: 'Imported',
                ...meta,
                source: 'imported' as const,
                addedAt: Date.now(),
              };
            })
            .filter(Boolean) as Track[];
          return { name: String(firstPl.name || baseName), tracks };
        }
      }
    }

    if (filename.toLowerCase().endsWith('.csv')) {
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) return null;
      const tracks: Track[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].match(/(".*?"|[^,]+)/g)?.map((c) => c.replace(/^"|"$/g, '').replace(/""/g, '"')) || [];
        if (!cols[0]) continue;
        const title = cols[0].trim();
        const artist = (cols[1] || 'Unknown Artist').trim();
        const album = (cols[2] || 'CSV Import').trim();
        const meta = estimateTrackAudioMeta(`${artist}-${title}`);
        tracks.push({
          id: `csv-${Date.now()}-${i}`,
          title,
          artist,
          album,
          duration: 180,
          genre: cols[3]?.trim() || 'Imported',
          ...meta,
          source: 'imported',
          addedAt: Date.now(),
        });
      }
      return { name: baseName, tracks };
    }

    if (/\.(m3u|m3u8)$/i.test(filename)) {
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const tracks: Track[] = [];
      let pendingTitle = '';
      let pendingArtist = 'Unknown Artist';
      let pendingDur = 180;
      for (const line of lines) {
        if (line.startsWith('#EXTINF:')) {
          const match = line.match(/^#EXTINF:(-?\d+),(.*)$/);
          if (match) {
            pendingDur = Math.max(0, parseInt(match[1], 10)) || 180;
            const info = match[2];
            const split = info.split(' - ');
            if (split.length >= 2) {
              pendingArtist = split[0].trim();
              pendingTitle = split.slice(1).join(' - ').trim();
            } else {
              pendingTitle = info.trim();
            }
          }
        } else if (!line.startsWith('#')) {
          const title = pendingTitle || line.split('/').pop() || 'Track';
          const meta = estimateTrackAudioMeta(`${pendingArtist}-${title}`);
          tracks.push({
            id: `m3u-${Date.now()}-${tracks.length}`,
            title,
            artist: pendingArtist,
            album: 'M3U Import',
            duration: pendingDur,
            audioUrl: /^https?:\/\//i.test(line) ? line : undefined,
            genre: 'Imported',
            ...meta,
            source: 'imported',
            addedAt: Date.now(),
          });
          pendingTitle = '';
          pendingArtist = 'Unknown Artist';
        }
      }
      return tracks.length > 0 ? { name: baseName, tracks } : null;
    }
  } catch {
    return null;
  }
  return null;
}
