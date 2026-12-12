import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleTtsHttpRequest } from '../server/ttsSynthesizer';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  await handleTtsHttpRequest(req, res);
}
