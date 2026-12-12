import type { NeuralVoiceId } from '@/data/narration/offlineAudioManifest';
import { db, type WolfHostDB } from '@/infrastructure/database/db';

const MAX_CACHED_CLIPS = 200;

export interface TtsCacheStats {
  count: number;
  totalBytes: number;
}

function fnv1aHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function buildTtsCacheKey(voice: NeuralVoiceId, text: string): string {
  const normalized = text.trim().replace(/\s+/g, ' ');
  return `${voice}::${fnv1aHex(normalized)}::${normalized.length}`;
}

export async function getCachedTtsBlob(
  cacheKey: string,
  database: WolfHostDB = db,
): Promise<Blob | null> {
  if (typeof indexedDB === 'undefined') return null;
  try {
    const rec = await database.ttsAudioCache.get(cacheKey);
    if (!rec) return null;
    await database.ttsAudioCache.update(cacheKey, { lastUsedAt: Date.now() });
    return rec.blob;
  } catch {
    return null;
  }
}

export async function putCachedTtsBlob(
  params: {
    cacheKey: string;
    voice: NeuralVoiceId;
    text: string;
    blob: Blob;
  },
  database: WolfHostDB = db,
  maxClips: number = MAX_CACHED_CLIPS,
): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    const now = Date.now();
    await database.ttsAudioCache.put({
      cacheKey: params.cacheKey,
      voice: params.voice,
      text: params.text.trim(),
      blob: params.blob,
      byteLength: params.blob.size,
      createdAt: now,
      lastUsedAt: now,
    });

    const total = await database.ttsAudioCache.count();
    if (total > maxClips) {
      const oldest = await database.ttsAudioCache
        .orderBy('lastUsedAt')
        .limit(total - maxClips)
        .primaryKeys();
      if (oldest.length > 0) {
        await database.ttsAudioCache.bulkDelete(oldest);
      }
    }
  } catch {
    // Ignore storage quota or private browsing IndexedDB failures
  }
}

export async function getTtsCacheStats(
  database: WolfHostDB = db,
): Promise<TtsCacheStats> {
  if (typeof indexedDB === 'undefined') {
    return { count: 0, totalBytes: 0 };
  }
  try {
    const items = await database.ttsAudioCache.toArray();
    const totalBytes = items.reduce((sum, item) => sum + item.byteLength, 0);
    return { count: items.length, totalBytes };
  } catch {
    return { count: 0, totalBytes: 0 };
  }
}

export async function clearTtsAudioCache(database: WolfHostDB = db): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    await database.ttsAudioCache.clear();
  } catch {
    // Ignore
  }
}
