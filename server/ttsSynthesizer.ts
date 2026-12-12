import type { IncomingMessage, ServerResponse } from 'node:http';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

export const ALLOWED_NEURAL_VOICES = [
  'vi-VN-NamMinhNeural',
  'vi-VN-HoaiMyNeural',
] as const;

export type NeuralVoiceId = (typeof ALLOWED_NEURAL_VOICES)[number];

export interface TtsSynthesizeOptions {
  text: string;
  voice?: string;
  rate?: number;
  pitchHz?: number;
}

const MAX_TEXT_LENGTH = 600;

export function normalizeNeuralVoice(voice?: string): NeuralVoiceId {
  if (voice === 'vi-VN-HoaiMyNeural') return 'vi-VN-HoaiMyNeural';
  return 'vi-VN-NamMinhNeural';
}

export function formatRatePercent(rate: number = 1.0): string {
  const clamped = Math.max(0.75, Math.min(1.3, Number.isFinite(rate) ? rate : 1.0));
  const pct = Math.round((clamped - 1.0) * 100);
  return `${pct >= 0 ? '+' : ''}${pct}%`;
}

export function formatPitchHz(pitchHz: number = 0): string {
  const clamped = Math.max(-15, Math.min(15, Number.isFinite(pitchHz) ? Math.round(pitchHz) : 0));
  return `${clamped >= 0 ? '+' : ''}${clamped}Hz`;
}

export async function synthesizeVietnameseSpeech(
  opts: TtsSynthesizeOptions,
): Promise<Buffer> {
  const cleanedText = opts.text.trim();
  if (!cleanedText || cleanedText.length > MAX_TEXT_LENGTH) {
    throw new Error(`Nội dung TTS phải có độ dài từ 1 đến ${MAX_TEXT_LENGTH} ký tự.`);
  }

  const voice = normalizeNeuralVoice(opts.voice);
  const defaultPitch = voice === 'vi-VN-NamMinhNeural' ? -4 : 0;
  const rateStr = formatRatePercent(opts.rate ?? 1.0);
  const pitchStr = formatPitchHz(opts.pitchHz ?? defaultPitch);

  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 8000,
    synthesisTimeoutMs: 15000,
  });

  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(cleanedText, {
      rate: rateStr,
      pitch: pitchStr,
    });

    const buffer = await new Promise<Buffer>((resolve, reject) => {
      const chunks: Buffer[] = [];
      audioStream.on('data', (chunk: Buffer | Uint8Array) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });
      audioStream.on('end', () => {
        resolve(Buffer.concat(chunks));
      });
      audioStream.on('error', (err: Error) => {
        reject(err);
      });
    });

    if (buffer.length === 0) {
      throw new Error('Luồng âm thanh trả về rỗng.');
    }

    return buffer;
  } finally {
    tts.close();
  }
}

interface RequestWithOptionalBody extends IncomingMessage {
  body?: unknown;
}

async function readJsonPayload(req: RequestWithOptionalBody): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim().length > 0) {
    return JSON.parse(req.body) as Record<string, unknown>;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array));
    const total = chunks.reduce((acc, b) => acc + b.length, 0);
    if (total > 16 * 1024) {
      throw new Error('Payload quá lớn.');
    }
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  const parsed = JSON.parse(raw) as unknown;
  if (!parsed || typeof parsed !== 'object') return {};
  return parsed as Record<string, unknown>;
}

function sendJson(res: ServerResponse, statusCode: number, body: Record<string, string>): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export async function handleTtsHttpRequest(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase();
  if (method !== 'POST' && method !== 'GET') {
    sendJson(res, 405, { error: 'Phương thức không được hỗ trợ.' });
    return;
  }

  let text = '';
  let voice: string | undefined;
  let rate: number | undefined;
  let pitchHz: number | undefined;

  try {
    if (method === 'GET') {
      const url = new URL(req.url ?? '/api/tts', 'http://localhost');
      text = url.searchParams.get('text') ?? '';
      voice = url.searchParams.get('voice') ?? undefined;
      const rParam = url.searchParams.get('rate');
      if (rParam !== null) rate = Number(rParam);
      const pParam = url.searchParams.get('pitch');
      if (pParam !== null) pitchHz = Number(pParam);
    } else {
      const payload = await readJsonPayload(req);
      text = typeof payload['text'] === 'string' ? payload['text'] : '';
      voice = typeof payload['voice'] === 'string' ? payload['voice'] : undefined;
      if (typeof payload['rate'] === 'number') rate = payload['rate'];
      if (typeof payload['pitchHz'] === 'number') pitchHz = payload['pitchHz'];
    }
  } catch {
    sendJson(res, 400, { error: 'Dữ liệu yêu cầu TTS không hợp lệ.' });
    return;
  }

  if (!text.trim() || text.trim().length > MAX_TEXT_LENGTH) {
    sendJson(res, 400, {
      error: `Vui lòng cung cấp văn bản từ 1 đến ${MAX_TEXT_LENGTH} ký tự.`,
    });
    return;
  }

  try {
    const audioBuffer = await synthesizeVietnameseSpeech({
      text,
      voice,
      rate,
      pitchHz,
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(audioBuffer.length));
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
    res.end(audioBuffer);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Lỗi tổng hợp giọng nói Neural.';
    sendJson(res, 502, { error: msg });
  }
}
