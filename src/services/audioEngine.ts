import { EQ_FREQUENCIES } from '../data/presets';

export interface AudioCallbacks {
  onTimeUpdate: (currentTime: number, duration: number) => void;
  onPlayStateChange: (isPlaying: boolean) => void;
  onEnded: () => void;
  onError: (message: string) => void;
  onBuffering: (isBuffering: boolean) => void;
}

class SonoraAudioEngine {
  private audio: HTMLAudioElement;
  private ctx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private filters: BiquadFilterNode[] = [];
  private gainNode: GainNode | null = null;
  private pannerNode: StereoPannerNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(128));
  private waveData: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(128));
  private isUsingWebAudio = false;
  private isPlayingState = false;
  private currentVolume = 0.82;
  private currentSpeed = 1;
  private currentEq: number[] = Array(10).fill(0);
  private normalize = true;
  private monoAudio = false;
  private audioBalance = 0;
  private externalPlaying = false;
  private callbacks: AudioCallbacks | null = null;
  private fakePhase = 0;

  public setExternalPlaying(playing: boolean) {
    this.externalPlaying = playing;
  }

  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'metadata';
    this.audio.volume = this.currentVolume;

    this.audio.addEventListener('timeupdate', () => {
      const dur = Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
      this.callbacks?.onTimeUpdate(this.audio.currentTime || 0, dur);
    });
    this.audio.addEventListener('play', () => {
      this.isPlayingState = true;
      this.callbacks?.onPlayStateChange(true);
    });
    this.audio.addEventListener('pause', () => {
      this.isPlayingState = false;
      this.callbacks?.onPlayStateChange(false);
    });
    this.audio.addEventListener('waiting', () => {
      this.callbacks?.onBuffering(true);
    });
    this.audio.addEventListener('playing', () => {
      this.callbacks?.onBuffering(false);
    });
    this.audio.addEventListener('canplay', () => {
      this.callbacks?.onBuffering(false);
    });
    this.audio.addEventListener('ended', () => {
      this.isPlayingState = false;
      this.callbacks?.onEnded();
    });
    this.audio.addEventListener('error', () => {
      this.isPlayingState = false;
      this.callbacks?.onBuffering(false);
      this.callbacks?.onError('Could not stream this audio source. Try another track or local file.');
    });
  }

  public setCallbacks(cb: AudioCallbacks) {
    this.callbacks = cb;
  }

  private ensureWebAudio(): boolean {
    if (this.sourceNode) return true;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.sourceNode = this.ctx.createMediaElementSource(this.audio);
      this.filters = EQ_FREQUENCIES.map((freq, idx) => {
        const f = this.ctx!.createBiquadFilter();
        f.type = idx === 0 ? 'lowshelf' : idx === EQ_FREQUENCIES.length - 1 ? 'highshelf' : 'peaking';
        f.frequency.value = freq;
        f.Q.value = 1.25;
        f.gain.value = this.currentEq[idx] || 0;
        return f;
      });
      this.gainNode = this.ctx.createGain();
      this.pannerNode = this.ctx.createStereoPanner();
      this.pannerNode.pan.value = this.monoAudio ? 0 : this.audioBalance;
      this.gainNode.channelCountMode = this.monoAudio ? 'explicit' : 'max';
      this.gainNode.channelCount = this.monoAudio ? 1 : 2;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.8;

      let prev: AudioNode = this.sourceNode;
      for (const filter of this.filters) {
        prev.connect(filter);
        prev = filter;
      }
      prev.connect(this.gainNode);
      this.gainNode.connect(this.pannerNode);
      this.pannerNode.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      this.waveData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      this.isUsingWebAudio = true;
      this.applyGain();
      return true;
    } catch {
      this.isUsingWebAudio = false;
      return false;
    }
  }

  private applyGain() {
    const target = this.normalize ? Math.min(1, this.currentVolume * 0.92) : this.currentVolume;
    this.audio.volume = this.isUsingWebAudio ? 1 : target;
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(target, this.ctx.currentTime, 0.025);
    }
  }

  public async loadAndPlay(url: string, isLocalBlob: boolean) {
    this.callbacks?.onBuffering(true);
    // Avoid attaching Web Audio cross-origin restriction to non-CORS radio streams
    if (isLocalBlob) {
      this.audio.crossOrigin = null;
      this.ensureWebAudio();
      if (this.ctx?.state === 'suspended') {
        await this.ctx.resume().catch(() => {});
      }
    } else if (!this.sourceNode) {
      this.audio.crossOrigin = null;
    }

    this.audio.src = url;
    this.audio.playbackRate = this.currentSpeed;
    this.applyGain();
    try {
      await this.audio.play();
    } catch {
      this.callbacks?.onBuffering(false);
      this.callbacks?.onError('Playback was blocked or stream is unavailable. Press play to retry.');
    }
  }

  public async play() {
    if (this.ctx?.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }
    try {
      await this.audio.play();
    } catch {
      this.callbacks?.onError('Press play again to start audio playback.');
    }
  }

  public pause() {
    this.audio.pause();
  }

  public seek(seconds: number) {
    if (!Number.isFinite(this.audio.duration) || this.audio.duration <= 0) return;
    this.audio.currentTime = Math.max(0, Math.min(this.audio.duration, seconds));
  }

  public setVolume(vol: number) {
    this.currentVolume = Math.max(0, Math.min(1, vol));
    this.applyGain();
  }

  public setPlaybackSpeed(speed: number) {
    this.currentSpeed = Math.max(0.5, Math.min(2, speed));
    this.audio.playbackRate = this.currentSpeed;
  }

  public setNormalize(normalize: boolean) {
    this.normalize = normalize;
    this.applyGain();
  }

  public setMonoAudio(mono: boolean) {
    this.monoAudio = mono;
    if (this.gainNode) {
      this.gainNode.channelCountMode = mono ? 'explicit' : 'max';
      this.gainNode.channelCount = mono ? 1 : 2;
    }
    if (this.pannerNode && this.ctx) {
      this.pannerNode.pan.setTargetAtTime(mono ? 0 : this.audioBalance, this.ctx.currentTime, 0.02);
    }
  }

  public setAudioBalance(balance: number) {
    this.audioBalance = Math.max(-1, Math.min(1, balance));
    if (this.pannerNode && this.ctx && !this.monoAudio) {
      this.pannerNode.pan.setTargetAtTime(this.audioBalance, this.ctx.currentTime, 0.02);
    }
  }

  public setEqBands(bands: number[]) {
    this.currentEq = bands;
    if (this.filters.length === bands.length && this.ctx) {
      bands.forEach((gain, idx) => {
        this.filters[idx].gain.setTargetAtTime(gain, this.ctx!.currentTime, 0.02);
      });
    }
  }

  public getVisualizationData(): { freq: Uint8Array; wave: Uint8Array } {
    if (this.isUsingWebAudio && this.analyser && this.isPlayingState) {
      this.analyser.getByteFrequencyData(this.freqData);
      this.analyser.getByteTimeDomainData(this.waveData);
      let sum = 0;
      for (let i = 0; i < this.freqData.length; i++) sum += this.freqData[i];
      if (sum > 20) {
        return { freq: this.freqData, wave: this.waveData };
      }
    }

    // Smooth responsive fallback signal when external audio streams omit CORS headers
    const len = this.freqData.length;
    if (this.isPlayingState || this.externalPlaying) {
      this.fakePhase += 0.095;
      for (let i = 0; i < len; i++) {
        const norm = i / len;
        const bass = Math.exp(-norm * 3.8) * (0.65 + 0.35 * Math.sin(this.fakePhase * 2.1));
        const mid =
          Math.exp(-Math.pow((norm - 0.32) * 4.5, 2)) *
          (0.55 + 0.45 * Math.sin(this.fakePhase * 1.45 + i * 0.25));
        const treble =
          Math.exp(-Math.pow((norm - 0.72) * 4, 2)) *
          (0.4 + 0.4 * Math.cos(this.fakePhase * 3.1 + i * 0.4));
        const eqBoost = 1 + (this.currentEq[Math.min(9, Math.floor(norm * 10))] || 0) / 28;
        const val = Math.min(255, Math.max(8, (bass * 195 + mid * 150 + treble * 110) * eqBoost));
        this.freqData[i] = this.freqData[i] * 0.65 + val * 0.35;
        this.waveData[i] =
          128 +
          Math.sin(this.fakePhase * 2.4 + i * 0.22) * (32 + bass * 42) +
          Math.cos(this.fakePhase * 4.8 + i * 0.5) * 14;
      }
    } else {
      for (let i = 0; i < len; i++) {
        this.freqData[i] = Math.max(0, this.freqData[i] * 0.88);
        this.waveData[i] = 128 + (this.waveData[i] - 128) * 0.85;
      }
    }
    return { freq: this.freqData, wave: this.waveData };
  }
}

export const audioEngine = new SonoraAudioEngine();
