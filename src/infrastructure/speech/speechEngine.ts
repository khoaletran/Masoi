export interface SpeechVoiceInfo {
  voiceURI: string;
  name: string;
  lang: string;
}

type SubtitleListener = (text: string | null) => void;

class SpeechEngineService {
  private listeners = new Set<SubtitleListener>();
  private currentSubtitle: string | null = null;
  private clearTimer: ReturnType<typeof setTimeout> | null = null;

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  listVoices(): SpeechVoiceInfo[] {
    if (!this.isSupported()) return [];
    const voices = window.speechSynthesis.getVoices();
    const mapped = voices.map((v) => ({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
    }));
    // Prioritize Vietnamese voices at top
    return mapped.sort((a, b) => {
      const aVi = a.lang.toLowerCase().startsWith('vi') ? 0 : 1;
      const bVi = b.lang.toLowerCase().startsWith('vi') ? 0 : 1;
      return aVi - bVi || a.name.localeCompare(b.name);
    });
  }

  subscribeSubtitle(listener: SubtitleListener): () => void {
    this.listeners.add(listener);
    listener(this.currentSubtitle);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitSubtitle(text: string | null): void {
    this.currentSubtitle = text;
    for (const listener of this.listeners) {
      listener(text);
    }
  }

  stop(): void {
    if (this.clearTimer) {
      clearTimeout(this.clearTimer);
      this.clearTimer = null;
    }
    if (this.isSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser synthesis errors when restricted
      }
    }
  }

  speak(
    text: string,
    opts: { enabled: boolean; rate?: number; voiceURI?: string | null },
  ): void {
    if (!text.trim()) return;

    if (this.clearTimer) {
      clearTimeout(this.clearTimer);
      this.clearTimer = null;
    }
    // Always display subtitle even when TTS audio is muted or unavailable offline
    this.emitSubtitle(text);

    if (!opts.enabled || !this.isSupported()) {
      this.clearTimer = setTimeout(() => {
        this.emitSubtitle(null);
      }, 6500);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';
      utterance.rate = opts.rate ?? 1.0;

      const voices = window.speechSynthesis.getVoices();
      const chosen =
        (opts.voiceURI ? voices.find((v) => v.voiceURI === opts.voiceURI) : undefined) ??
        voices.find((v) => v.lang.toLowerCase().startsWith('vi'));

      if (chosen) {
        utterance.voice = chosen;
      }

      utterance.onend = () => {
        this.clearTimer = setTimeout(() => {
          this.emitSubtitle(null);
        }, 2500);
      };
      utterance.onerror = () => {
        this.clearTimer = setTimeout(() => {
          this.emitSubtitle(null);
        }, 5500);
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      this.clearTimer = setTimeout(() => {
        this.emitSubtitle(null);
      }, 5500);
    }
  }
}

export const speechEngine = new SpeechEngineService();
