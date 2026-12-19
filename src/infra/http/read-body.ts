import type { IncomingMessage } from 'node:http';

export type BodyResult = { kind: 'ok'; body: string } | { kind: 'tooLarge' };

/** Reads the body up to `maxBytes` and stops reading past it. */
export function readBody(request: IncomingMessage, maxBytes: number): Promise<BodyResult> {
  const declared = Number(request.headers['content-length']);
  if (Number.isFinite(declared) && declared > maxBytes) {
    return Promise.resolve({ kind: 'tooLarge' });
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        request.removeAllListeners('data');
        request.resume();
        resolve({ kind: 'tooLarge' });
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => resolve({ kind: 'ok', body: Buffer.concat(chunks).toString('utf8') }));
    request.on('error', reject);
  });
}
