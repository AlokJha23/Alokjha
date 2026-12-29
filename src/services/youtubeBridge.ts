// Lightweight singleton wrapper around the official YouTube IFrame Player API
// Keeps playback time, duration, pause/play, volume, speed, and errors in sync with Alok.

export interface YTCallbacks {
  onTimeUpdate: (currentTime: number, duration: number) => void;
  onStateChange: (state: 'playing' | 'paused' | 'buffering' | 'ended') => void;
  onError: (code: number) => void;
}

interface YTPlayerInstance {
  loadVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (vol: number) => void;
  setPlaybackRate: (rate: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  stopVideo: () => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: string | HTMLElement,
        opts: {
          width?: string | number;
          height?: string | number;
          videoId?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: () => void;
            onStateChange?: (e: { data: number }) => void;
            onError?: (e: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiLoadPromise: Promise<void> | null = null;

function loadYouTubeIframeAPI(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  if (apiLoadPromise) return apiLoadPromise;

  apiLoadPromise = new Promise<void>((resolve) => {
    const existing = document.getElementById('alok-yt-api');
    if (!existing) {
      const script = document.createElement('script');
      script.id = 'alok-yt-api';
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prev) prev();
      resolve();
    };
    // Safety polling fallback
    const poll = window.setInterval(() => {
      if (window.YT?.Player) {
        window.clearInterval(poll);
        resolve();
      }
    }, 150);
  });

  return apiLoadPromise;
}

class YouTubeBridge {
  private player: YTPlayerInstance | null = null;
  private ready = false;
  private active = false;
  private pollTimer: number | null = null;
  private pendingVideoId: string | null = null;
  private pendingVolume = 82;
  private pendingRate = 1;
  private callbacks: YTCallbacks | null = null;
  private containerId = 'alok-youtube-host';

  public setCallbacks(cb: YTCallbacks) {
    this.callbacks = cb;
  }

  private startPolling() {
    if (this.pollTimer) return;
    this.pollTimer = window.setInterval(() => {
      if (!this.active || !this.player || !this.ready) return;
      try {
        const t = this.player.getCurrentTime() || 0;
        const d = this.player.getDuration() || 0;
        this.callbacks?.onTimeUpdate(t, d);
      } catch {
        // ignore transient iframe read error
      }
    }, 200);
  }

  private stopPolling() {
    if (this.pollTimer) {
      window.clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  public async ensurePlayer(): Promise<void> {
    await loadYouTubeIframeAPI();
    if (this.player) return;

    const host = document.getElementById(this.containerId);
    if (!host || !window.YT?.Player) return;

    await new Promise<void>((resolve) => {
      this.player = new window.YT!.Player(host, {
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          controls: 1,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            this.ready = true;
            this.player?.setVolume(this.pendingVolume);
            this.player?.setPlaybackRate(this.pendingRate);
            if (this.pendingVideoId) {
              const id = this.pendingVideoId;
              this.pendingVideoId = null;
              this.player?.loadVideoById(id);
            }
            resolve();
          },
          onStateChange: (e) => {
            if (!this.active) return;
            // 1 = playing, 2 = paused, 3 = buffering, 0 = ended
            if (e.data === 1) {
              this.callbacks?.onStateChange('playing');
              this.startPolling();
            } else if (e.data === 2) {
              this.callbacks?.onStateChange('paused');
            } else if (e.data === 3) {
              this.callbacks?.onStateChange('buffering');
            } else if (e.data === 0) {
              this.callbacks?.onStateChange('ended');
              this.stopPolling();
            }
          },
          onError: (e) => {
            if (!this.active) return;
            this.callbacks?.onError(e.data);
          },
        },
      });
    });
  }

  public async loadAndPlay(videoId: string) {
    this.active = true;
    this.pendingVideoId = videoId;
    this.callbacks?.onStateChange('buffering');
    await this.ensurePlayer();
    if (this.player && this.ready) {
      this.pendingVideoId = null;
      this.player.loadVideoById(videoId);
      this.player.setVolume(this.pendingVolume);
      this.player.setPlaybackRate(this.pendingRate);
      this.startPolling();
    }
  }

  public deactivate() {
    this.active = false;
    this.stopPolling();
    try {
      this.player?.pauseVideo();
      this.player?.stopVideo();
    } catch {
      // ignore
    }
  }

  public play() {
    this.active = true;
    try {
      this.player?.playVideo();
      this.startPolling();
    } catch {
      // ignore
    }
  }

  public pause() {
    try {
      this.player?.pauseVideo();
    } catch {
      // ignore
    }
  }

  public seek(seconds: number) {
    try {
      this.player?.seekTo(Math.max(0, seconds), true);
    } catch {
      // ignore
    }
  }

  public setVolume(vol0to1: number) {
    this.pendingVolume = Math.round(Math.max(0, Math.min(1, vol0to1)) * 100);
    if (this.player && this.ready) {
      try {
        this.player.setVolume(this.pendingVolume);
      } catch {
        // ignore
      }
    }
  }

  public setPlaybackRate(rate: number) {
    this.pendingRate = rate;
    if (this.player && this.ready) {
      try {
        this.player.setPlaybackRate(rate);
      } catch {
        // ignore
      }
    }
  }
}

export const youtubeBridge = new YouTubeBridge();
