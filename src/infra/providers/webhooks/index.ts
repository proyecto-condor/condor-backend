import { request } from 'node:https';
import { isPrivateLiteral, NOT_PUBLIC, publicLookup } from '../public-network/public-lookup';

const TIMEOUT_MS = 10_000;

export interface WebhookPostResult {
  status: number | null;
  error: string | null;
}

export interface WebhookSender {
  post(url: string, rawBody: string, headers: Record<string, string>): Promise<WebhookPostResult>;
}

/** Never throws: a refused host, network error or timeout comes back as `status: null`. */
export function createWebhookSender(): WebhookSender {
  return {
    post(url, rawBody, headers) {
      return new Promise((resolve) => {
        const fail = (error: string) => resolve({ status: null, error });
        if (isPrivateLiteral(new URL(url).hostname)) return fail(NOT_PUBLIC);

        const outgoing = request(
          url,
          {
            method: 'POST',
            lookup: publicLookup(),
            signal: AbortSignal.timeout(TIMEOUT_MS),
            headers: { ...headers, 'content-length': Buffer.byteLength(rawBody) },
          },
          (response) => {
            response.resume();
            const status = response.statusCode ?? null;
            const delivered = status !== null && status >= 200 && status < 300;
            resolve({ status, error: delivered ? null : `HTTP ${status}` });
          }
        );
        outgoing.on('error', (error) => fail(error.message));
        outgoing.end(rawBody);
      });
    },
  };
}
