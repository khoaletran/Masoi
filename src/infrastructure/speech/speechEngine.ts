import {
  getOfflineAudioUrl,
  OFFLINE_AUDIO_TEXTS,
  resolveNeuralVoiceForStyle,
  type NeuralVoiceId,
  type OfflineNarrationClipKey,
} from '@/data/narration/offlineAudioManifest';
import type {
  NarrationStyle,
  TtsEngineMode,
  TtsNeuralVoiceChoice,
} from '@/domain/types';
import {
  buildTtsCacheKey,
  getCachedTtsBlob,
  putCachedTtsBlob,
} from './ttsCache';

export interface SpeechVoiceInfo {
  voiceURI: string;
  name: string;
  lang: string;
  qualityScore: number;
}

export type SpeechPlaybackSource =
  | 'cache'
  | 'online_neural'
  | 'offline_pack'
  | 'device_tts'
  | 'subtitle_only';

export interface SpeechStatus {
  subtitle: string | null;
  source: SpeechPlaybackSource | null;
  isLoading: boolean;
  isPlaying: boolean;
}

export interface SpeakOptions {
  enabled: boolean;
  engineMode?: TtsEngineMode;
  neuralVoice?: TtsNeuralVoiceChoice;
  narrationStyle?: NarrationStyle;
  rate?: number;
  voiceURI?: string | null;
  offlineClipKey?: OfflineNarrationClipKey;
}

type StatusListener = (status: SpeechStatus) => void;
type SubtitleListener = (text: string | null) => void;

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';

function scoreVietnameseVoice(name: string, lang: string): number {
  const lowerName = name.toLowerCase();
  const lowerLang = lang.toLowerCase();
  if (!lowerLang.startsWith('vi')) return 0;

  let score = 50;
  if (
    lowerName.includes('enhanced') ||
    lowerName.includes('premium') ||
    lowerName.includes('siri') ||
    lowerName.includes('natural') ||
    lowerName.includes('neural') ||
    lowerName.includes('google')
  ) {
    score += 40;
  }
  if (lowerName.includes('linh') && !lowerName.includes('enhanced') && !lowerName.includes('premium')) {
    score -= 10;
  }
  return score;
}

export function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (ua.includes('Mac') && typeof document !== 'undefined' && 'ontouchend' in document)
  );
}

class SpeechEngineService {
  private statusListeners = new Set<StatusListener>();
  private subtitleListeners = new Set<SubtitleListener>();
  private status: SpeechStatus = {
    subtitle: null,
    source: null,
    isLoading: false,
    isPlaying: false,
  };
  private clearTimer: ReturnType<typeof setTimeout> | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private activeAbortController: AbortController | null = null;
  private unlocked = false;
  private unlockListenersBound = false;
  private speakEpoch = 0;

  constructor() {
    this.bindGestureUnlock();
  }

  private bindGestureUnlock(): void {
    if (typeof window === 'undefined' || this.unlockListenersBound) return;
    this.unlockListenersBound = true;
    const onGesture = () => {
      this.unlock();
    };
    window.addEventListener('pointerdown', onGesture, { once: true, passive: true });
    window.addEventListener('touchstart', onGesture, { once: true, passive: true });
    window.addEventListener('click', onGesture, { once: true, passive: true });
  }

  private getAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
      this.audioEl.setAttribute('playsinline', 'true');
    }
    return this.audioEl;
  }

  // Unlocks the single persistent HTMLAudioElement synchronously on user interaction for iOS Safari
  unlock(): void {
    const audio = this.getAudioElement();
    if (!audio || this.unlocked) return;
    try {
      audio.src = SILENT_WAV_DATA_URI;
      audio.volume = 0.01;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        void playPromise
          .then(() => {
            audio.pause();
            audio.currentTime = 0;
            audio.volume = 1;
            this.unlocked = true;
          })
          .catch(() => {
            audio.volume = 1;
          });
      } else {
        this.unlocked = true;
        audio.volume = 1;
      }
    } catch {
      // Ignore audio unlock errors
    }
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  listVoices(opts: { includeOtherLanguages?: boolean } = {}): SpeechVoiceInfo[] {
    if (!this.isSupported()) return [];
    const voices = window.speechSynthesis.getVoices();
    const mapped: SpeechVoiceInfo[] = voices
      .map((v) => ({
        voiceURI: v.voiceURI,
        name: v.name,
        lang: v.lang,
        qualityScore: scoreVietnameseVoice(v.name, v.lang),
      }))
      .filter((v) =>
        opts.includeOtherLanguages ? true : v.lang.toLowerCase().startsWith('vi'),
      );

    return mapped.sort((a, b) => {
      if (a.qualityScore !== b.qualityScore) {
        return b.qualityScore - a.qualityScore;
      }
      return a.name.localeCompare(b.name);
    });
  }

  hasOnlyCompactVietnameseVoice(): boolean {
    const viVoices = this.listVoices({ includeOtherLanguages: false });
    if (viVoices.length === 0) return false;
    return viVoices.every((v) => v.qualityScore < 70);
  }

  subscribeStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  subscribeSubtitle(listener: SubtitleListener): () => void {
    this.subtitleListeners.add(listener);
    listener(this.status.subtitle);
    return () => {
      this.subtitleListeners.delete(listener);
    };
  }

  private emitStatus(partial: Partial<SpeechStatus>): void {
    this.status = { ...this.status, ...partial };
    for (const listener of this.statusListeners) {
      listener(this.status);
    }
    if ('subtitle' in partial) {
      for (const listener of this.subtitleListeners) {
        listener(this.status.subtitle);
      }
    }
  }

  private cleanupObjectUrl(): void {
    if (this.activeObjectUrl) {
      try {
        URL.revokeObjectURL(this.activeObjectUrl);
      } catch {
        // Ignore revoke errors
      }
      this.activeObjectUrl = null;
    }
  }

  private scheduleSubtitleClear(delayMs: number): void {
    if (this.clearTimer) {
      clearTimeout(this.clearTimer);
    }
    this.clearTimer = setTimeout(() => {
      this.emitStatus({
        subtitle: null,
        isLoading: false,
        isPlaying: false,
      });
    }, delayMs);
  }

  stop(): void {
    this.speakEpoch += 1;
    if (this.clearTimer) {
      clearTimeout(this.clearTimer);
      this.clearTimer = null;
    }
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.onended = null;
        this.audioEl.onerror = null;
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {
        // Ignore audio stop errors
      }
    }
    this.cleanupObjectUrl();
    if (this.isSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser synthesis errors when restricted
      }
    }
    this.emitStatus({ isLoading: false, isPlaying: false });
  }

  private async playAudioSource(
    src: string,
    isBlobUrl: boolean,
    rate: number,
    sourceLabel: SpeechPlaybackSource,
    epoch: number,
  ): Promise<boolean> {
    const audio = this.getAudioElement();
    if (!audio || epoch !== this.speakEpoch) {
      if (isBlobUrl) URL.revokeObjectURL(src);
      return false;
    }

    this.cleanupObjectUrl();
    if (isBlobUrl) {
      this.activeObjectUrl = src;
    }

    return new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (!ok) {
          audio.onended = null;
          audio.onerror = null;
        }
        resolve(ok);
      };

      audio.src = src;
      audio.volume = 1;
      audio.playbackRate = Math.max(0.75, Math.min(1.25, rate));
      audio.onended = () => {
        if (epoch === this.speakEpoch) {
          this.emitStatus({ isPlaying: false });
          this.scheduleSubtitleClear(2500);
        }
      };
      audio.onerror = () => {
        if (epoch === this.speakEpoch) {
          this.emitStatus({ isPlaying: false });
        }
        finish(false);
      };

      try {
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (epoch !== this.speakEpoch) {
              audio.pause();
              finish(false);
              return;
            }
            this.emitStatus({
              source: sourceLabel,
              isLoading: false,
              isPlaying: true,
            });
            finish(true);
          }).catch(() => {
            finish(false);
          });
        } else {
          this.emitStatus({
            source: sourceLabel,
            isLoading: false,
            isPlaying: true,
          });
          finish(true);
        }
      } catch {
        finish(false);
      }
    });
  }

  private playWebSpeechFallback(
    text: string,
    rate: number,
    preferredVoiceURI: string | null | undefined,
    epoch: number,
  ): void {
    if (epoch !== this.speakEpoch) return;
    if (!this.isSupported()) {
      this.emitStatus({
        source: 'subtitle_only',
        isLoading: false,
        isPlaying: false,
      });
      this.scheduleSubtitleClear(6500);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';
      utterance.rate = Math.max(0.75, Math.min(1.3, rate));

      const rawVoices = window.speechSynthesis.getVoices();
      const viSorted = this.listVoices({ includeOtherLanguages: false });
      const chosen =
        (preferredVoiceURI
          ? rawVoices.find((v) => v.voiceURI === preferredVoiceURI)
          : undefined) ??
        (viSorted[0] ? rawVoices.find((v) => v.voiceURI === viSorted[0]!.voiceURI) : undefined) ??
        rawVoices.find((v) => v.lang.toLowerCase().startsWith('vi'));

      if (chosen) {
        utterance.voice = chosen;
      }

      this.emitStatus({
        source: 'device_tts',
        isLoading: false,
        isPlaying: true,
      });

      utterance.onend = () => {
        if (epoch === this.speakEpoch) {
          this.emitStatus({ isPlaying: false });
          this.scheduleSubtitleClear(2500);
        }
      };
      utterance.onerror = () => {
        if (epoch === this.speakEpoch) {
          this.emitStatus({ isPlaying: false });
          this.scheduleSubtitleClear(5500);
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      this.emitStatus({
        source: 'subtitle_only',
        isLoading: false,
        isPlaying: false,
      });
      this.scheduleSubtitleClear(5500);
    }
  }

  private async fetchOnlineNeuralBlob(
    text: string,
    voice: NeuralVoiceId,
    signal: AbortSignal,
  ): Promise<Blob | null> {
    if (typeof fetch !== 'function') return null;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

    const timeout = setTimeout(() => {
      if (this.activeAbortController && this.activeAbortController.signal === signal) {
        this.activeAbortController.abort();
      }
    }, 4500);

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice, rate: 1.0 }),
        signal,
      });
      if (!response.ok) return null;
      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('audio')) return null;
      const blob = await response.blob();
      if (blob.size < 500) return null;
      return blob;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  speak(text: string, opts: SpeakOptions): void {
    const trimmed = text.trim();
    if (!trimmed) return;

    this.stop();
    const epoch = this.speakEpoch;
    const engineMode = opts.engineMode ?? 'auto';
    const rate = opts.rate ?? 1.0;

    this.emitStatus({
      subtitle: trimmed,
      source: opts.enabled ? null : 'subtitle_only',
      isLoading: opts.enabled && engineMode !== 'device_tts',
      isPlaying: false,
    });

    if (!opts.enabled) {
      this.scheduleSubtitleClear(6500);
      return;
    }

    if (engineMode === 'device_tts') {
      this.playWebSpeechFallback(trimmed, rate, opts.voiceURI, epoch);
      return;
    }

    const neuralVoice = resolveNeuralVoiceForStyle(
      opts.neuralVoice,
      opts.narrationStyle ?? 'horror',
    );
    void this.runNeuralPipeline(trimmed, neuralVoice, rate, opts, epoch);
  }

  private async runNeuralPipeline(
    text: string,
    neuralVoice: NeuralVoiceId,
    rate: number,
    opts: SpeakOptions,
    epoch: number,
  ): Promise<void> {
    const offlineKey = opts.offlineClipKey;
    const offlineExactMatch =
      offlineKey !== undefined && OFFLINE_AUDIO_TEXTS[offlineKey].trim() === text;

    // 1. Static offline exact match fast-path (zero network needed)
    if (offlineExactMatch && offlineKey) {
      const ok = await this.playAudioSource(
        getOfflineAudioUrl(neuralVoice, offlineKey),
        false,
        rate,
        'offline_pack',
        epoch,
      );
      if (ok || epoch !== this.speakEpoch) return;
    }

    // 2. IndexedDB persistent cache
    const cacheKey = buildTtsCacheKey(neuralVoice, text);
    const cachedBlob = await getCachedTtsBlob(cacheKey);
    if (epoch !== this.speakEpoch) return;

    if (cachedBlob) {
      const blobUrl = URL.createObjectURL(cachedBlob);
      const ok = await this.playAudioSource(blobUrl, true, rate, 'cache', epoch);
      if (ok || epoch !== this.speakEpoch) return;
    }

    // 3. Dynamic online Neural TTS (/api/tts) when in 'auto' mode
    if ((opts.engineMode ?? 'auto') === 'auto') {
      const controller = new AbortController();
      this.activeAbortController = controller;
      const fetchedBlob = await this.fetchOnlineNeuralBlob(text, neuralVoice, controller.signal);
      if (this.activeAbortController === controller) {
        this.activeAbortController = null;
      }
      if (epoch !== this.speakEpoch) return;

      if (fetchedBlob) {
        void putCachedTtsBlob({
          cacheKey,
          voice: neuralVoice,
          text,
          blob: fetchedBlob,
        });
        const blobUrl = URL.createObjectURL(fetchedBlob);
        const ok = await this.playAudioSource(
          blobUrl,
          true,
          rate,
          'online_neural',
          epoch,
        );
        if (ok || epoch !== this.speakEpoch) return;
      }
    }

    // 4. Fallback to bundled offline Neural clip for the phase/seat
    if (offlineKey) {
      const ok = await this.playAudioSource(
        getOfflineAudioUrl(neuralVoice, offlineKey),
        false,
        rate,
        'offline_pack',
        epoch,
      );
      if (ok || epoch !== this.speakEpoch) return;
    }

    // 5. Final fallback to device Web Speech API
    this.playWebSpeechFallback(text, rate, opts.voiceURI, epoch);
  }

  // Silently warms IndexedDB cache for upcoming custom player turn lines when online
  async prefetch(
    texts: readonly string[],
    opts: {
      engineMode: TtsEngineMode;
      neuralVoice: TtsNeuralVoiceChoice;
      narrationStyle: NarrationStyle;
    },
  ): Promise<void> {
    if (opts.engineMode !== 'auto') return;
    if (typeof fetch !== 'function') return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

    const voice = resolveNeuralVoiceForStyle(opts.neuralVoice, opts.narrationStyle);
    const unique = [...new Set(texts.map((t) => t.trim()).filter(Boolean))].slice(0, 15);

    for (const text of unique) {
      const cacheKey = buildTtsCacheKey(voice, text);
      const existing = await getCachedTtsBlob(cacheKey);
      if (existing) continue;

      const controller = new AbortController();
      const blob = await this.fetchOnlineNeuralBlob(text, voice, controller.signal);
      if (blob) {
        await putCachedTtsBlob({ cacheKey, voice, text, blob });
      }
    }
  }
}

export const speechEngine = new SpeechEngineService();
