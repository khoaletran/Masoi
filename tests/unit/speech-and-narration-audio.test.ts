import 'fake-indexeddb/auto';
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  getOfflineAudioUrl,
  OFFLINE_AUDIO_KEYS,
  resolveGameOverClipKey,
  resolveNeuralVoiceForStyle,
  resolveNightFallClipKey,
  resolveTurnSeatClipKey,
} from '@/data/narration/offlineAudioManifest';
import { AppSettingsSchema } from '@/domain/types';
import { WolfHostDB } from '@/infrastructure/database/db';
import { speechEngine } from '@/infrastructure/speech/speechEngine';
import {
  buildTtsCacheKey,
  clearTtsAudioCache,
  getCachedTtsBlob,
  getTtsCacheStats,
  putCachedTtsBlob,
} from '@/infrastructure/speech/ttsCache';
import {
  formatPitchHz,
  formatRatePercent,
  normalizeNeuralVoice,
} from '../../server/ttsSynthesizer';

describe('Offline Neural Audio Pack & Resolvers', () => {
  it('bundles all 37 narration clips for both Nam Minh and Hoai My voices on disk', () => {
    expect(OFFLINE_AUDIO_KEYS).toHaveLength(37);

    for (const voiceDir of ['nam', 'nu']) {
      for (const key of OFFLINE_AUDIO_KEYS) {
        const filePath = path.resolve(
          process.cwd(),
          'public/audio/narration',
          voiceDir,
          `${key}.mp3`,
        );
        expect(fs.existsSync(filePath)).toBe(true);
        const stat = fs.statSync(filePath);
        expect(stat.size).toBeGreaterThan(1500);
        const fd = fs.openSync(filePath, 'r');
        const header = Buffer.alloc(3);
        fs.readSync(fd, header, 0, 3, 0);
        fs.closeSync(fd);
        const isMp3Sync = header[0] === 0xff && (header[1]! & 0xe0) === 0xe0;
        const isId3 = header.toString('ascii') === 'ID3';
        expect(isMp3Sync || isId3).toBe(true);
      }
    }
  });

  it('resolves voices by narration style and explicit choice', () => {
    expect(resolveNeuralVoiceForStyle('auto', 'horror')).toBe('vi-VN-NamMinhNeural');
    expect(resolveNeuralVoiceForStyle('auto', 'detective')).toBe('vi-VN-NamMinhNeural');
    expect(resolveNeuralVoiceForStyle('auto', 'fairytale')).toBe('vi-VN-HoaiMyNeural');
    expect(resolveNeuralVoiceForStyle('auto', 'humorous')).toBe('vi-VN-HoaiMyNeural');
    expect(resolveNeuralVoiceForStyle('vi-VN-HoaiMyNeural', 'horror')).toBe(
      'vi-VN-HoaiMyNeural',
    );
    expect(getOfflineAudioUrl('vi-VN-NamMinhNeural', 'test_sample')).toBe(
      '/audio/narration/nam/test_sample.mp3',
    );
    expect(getOfflineAudioUrl('vi-VN-HoaiMyNeural', 'test_sample')).toBe(
      '/audio/narration/nu/test_sample.mp3',
    );
  });

  it('resolves night, seat turn, and game-over clip keys safely', () => {
    expect(resolveNightFallClipKey(1)).toBe('night_fall_1');
    expect(resolveNightFallClipKey(6)).toBe('night_fall_6');
    expect(resolveNightFallClipKey(9)).toBe('night_fall_generic');
    expect(resolveTurnSeatClipKey(0)).toBe('turn_seat_1');
    expect(resolveTurnSeatClipKey(14)).toBe('turn_seat_15');
    expect(resolveTurnSeatClipKey(99)).toBe('turn_seat_1');
    expect(resolveGameOverClipKey(['villager'])).toBe('game_over_villager');
    expect(resolveGameOverClipKey(['werewolf'])).toBe('game_over_werewolf');
    expect(resolveGameOverClipKey(['villager', 'third_party'])).toBe('game_over_other');
  });
});

describe('Web Speech Vietnamese Voice Filter & Server Helpers', () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  });

  it('filters out non-Vietnamese voices by default and prioritizes Enhanced voices over compact Linh', () => {
    const fakeVoices = [
      { voiceURI: 'albert', name: 'Albert', lang: 'en-US' },
      { voiceURI: 'linh-compact', name: 'Linh', lang: 'vi-VN' },
      { voiceURI: 'linh-enhanced', name: 'Linh (Enhanced)', lang: 'vi-VN' },
      { voiceURI: 'amelie', name: 'Amelie', lang: 'fr-CA' },
    ];
    (globalThis as { window?: unknown }).window = {
      speechSynthesis: {
        getVoices: () => fakeVoices,
      },
    };

    const viOnly = speechEngine.listVoices();
    expect(viOnly.map((v) => v.voiceURI)).toEqual(['linh-enhanced', 'linh-compact']);

    const all = speechEngine.listVoices({ includeOtherLanguages: true });
    expect(all).toHaveLength(4);
    expect(all[0]?.voiceURI).toBe('linh-enhanced');
  });

  it('formats Edge TTS rate/pitch and upgrades legacy AppSettings cleanly', () => {
    expect(normalizeNeuralVoice('vi-VN-HoaiMyNeural')).toBe('vi-VN-HoaiMyNeural');
    expect(normalizeNeuralVoice('unknown')).toBe('vi-VN-NamMinhNeural');
    expect(formatRatePercent(1.0)).toBe('+0%');
    expect(formatRatePercent(0.8)).toBe('-20%');
    expect(formatRatePercent(1.25)).toBe('+25%');
    expect(formatPitchHz(-4)).toBe('-4Hz');

    const legacyParsed = AppSettingsSchema.safeParse({
      narrationStyle: 'horror',
      enableAudio: true,
      audioVolume: 0.55,
      enableTTS: true,
      ttsRate: 1.0,
      ttsVoiceURI: null,
      strictBlindTimer: true,
      reducedMotion: false,
      defaultTurnDurationSeconds: 15,
      defaultDiscussionDurationSeconds: 180,
    });
    expect(legacyParsed.success).toBe(true);
    if (legacyParsed.success) {
      expect(legacyParsed.data.ttsEngineMode).toBe('auto');
      expect(legacyParsed.data.ttsNeuralVoice).toBe('auto');
    }
  });
});

describe('IndexedDB TTS Audio Cache', () => {
  it('stores, retrieves, evicts LRU, reports stats, and clears audio blobs', async () => {
    const testDb = new WolfHostDB(`wolfhost_tts_cache_${Date.now()}`);
    const key1 = buildTtsCacheKey('vi-VN-NamMinhNeural', 'Xin chào Khoa');
    const key2 = buildTtsCacheKey('vi-VN-NamMinhNeural', 'Xin chào Minh');
    const key3 = buildTtsCacheKey('vi-VN-NamMinhNeural', 'Xin chào An');

    await putCachedTtsBlob(
      {
        cacheKey: key1,
        voice: 'vi-VN-NamMinhNeural',
        text: 'Xin chào Khoa',
        blob: new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'audio/mpeg' }),
      },
      testDb,
      2,
    );
    await new Promise((r) => setTimeout(r, 5));
    await putCachedTtsBlob(
      {
        cacheKey: key2,
        voice: 'vi-VN-NamMinhNeural',
        text: 'Xin chào Minh',
        blob: new Blob([new Uint8Array([5, 6, 7, 8])], { type: 'audio/mpeg' }),
      },
      testDb,
      2,
    );

    const hit1 = await getCachedTtsBlob(key1, testDb);
    expect(hit1).not.toBeNull();
    expect(hit1?.size).toBe(4);

    // Adding a 3rd item with maxClips=2 should evict key2 (least recently used after key1 was read)
    await new Promise((r) => setTimeout(r, 5));
    await putCachedTtsBlob(
      {
        cacheKey: key3,
        voice: 'vi-VN-NamMinhNeural',
        text: 'Xin chào An',
        blob: new Blob([new Uint8Array([9, 10])], { type: 'audio/mpeg' }),
      },
      testDb,
      2,
    );

    const stats = await getTtsCacheStats(testDb);
    expect(stats.count).toBe(2);
    expect(stats.totalBytes).toBe(6);

    await clearTtsAudioCache(testDb);
    const clearedStats = await getTtsCacheStats(testDb);
    expect(clearedStats.count).toBe(0);

    await testDb.delete();
  });
});
