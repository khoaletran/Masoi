import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT_DIR, 'src/data/narration/offlineAudioManifest.ts');
const OUT_BASE = path.join(ROOT_DIR, 'public/audio/narration');

function parseOfflineTextsFromManifest(sourceText) {
  const match = sourceText.match(
    /export const OFFLINE_AUDIO_TEXTS[^=]*=\s*\{([\s\S]*?)\n\};/,
  );
  if (!match) {
    throw new Error('Could not find OFFLINE_AUDIO_TEXTS in offlineAudioManifest.ts');
  }
  const body = match[1];
  const entries = [];
  const itemRegex = /^\s*([a-z0-9_]+):\s*(?:\n\s*)?'([^']+)'/gm;
  let m;
  while ((m = itemRegex.exec(body)) !== null) {
    entries.push([m[1], m[2]]);
  }
  if (entries.length < 30) {
    throw new Error(`Expected >= 30 offline audio entries, parsed only ${entries.length}`);
  }
  return entries;
}

async function synthesizeToBuffer(text, voice, pitch) {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 10000,
    synthesisTimeoutMs: 20000,
  });
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, { rate: '+0%', pitch });
    const buf = await new Promise((resolve, reject) => {
      const chunks = [];
      audioStream.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
      audioStream.on('end', () => resolve(Buffer.concat(chunks)));
      audioStream.on('error', reject);
    });
    if (buf.length < 1500) {
      throw new Error(`Audio buffer unexpectedly small (${buf.length} bytes)`);
    }
    return buf;
  } finally {
    tts.close();
  }
}

async function synthesizeWithRetry(text, voice, pitch, maxAttempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await synthesizeToBuffer(text, voice, pitch);
    } catch (err) {
      lastError = err;
      await new Promise((r) => setTimeout(r, attempt * 600));
    }
  }
  throw lastError;
}

async function main() {
  const manifestSource = await fs.readFile(MANIFEST_PATH, 'utf8');
  const entries = parseOfflineTextsFromManifest(manifestSource);
  const voices = [
    { id: 'vi-VN-NamMinhNeural', dir: 'nam', pitch: '-4Hz' },
    { id: 'vi-VN-HoaiMyNeural', dir: 'nu', pitch: '+0Hz' },
  ];

  const tasks = [];
  for (const voice of voices) {
    const targetDir = path.join(OUT_BASE, voice.dir);
    await fs.mkdir(targetDir, { recursive: true });
    for (const [key, text] of entries) {
      tasks.push({ voice, key, text, outFile: path.join(targetDir, `${key}.mp3`) });
    }
  }

  console.log(`Generating ${tasks.length} offline Neural MP3 clips...`);
  const concurrency = 3;
  let completed = 0;

  async function worker() {
    while (tasks.length > 0) {
      const task = tasks.shift();
      if (!task) return;
      const buf = await synthesizeWithRetry(task.text, task.voice.id, task.voice.pitch);
      await fs.writeFile(task.outFile, buf);
      completed += 1;
      if (completed % 15 === 0 || tasks.length === 0) {
        console.log(`Progress: ${completed}/74 clips saved.`);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log('Done generating offline Neural audio pack.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
