import { lookup } from 'node:dns';
import { request } from 'node:https';
import { isIP, type LookupFunction } from 'node:net';
import { isPublicAddress } from './public-address';

const TIMEOUT_MS = 10_000;
const NOT_PUBLIC = 'webhook host is not public';

export interface WebhookPostResult {
  status: number | null;
  error: string | null;
}

export interface WebhookSender {
  post(url: string, rawBody: string, headers: Record<string, string>): Promise<WebhookPostResult>;
}

// Checked at connection time, so a DNS answer cannot change between the check and the request.
const publicLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, []);
    const first = addresses[0];
    if (!first || !addresses.every((entry) => isPublicAddress(entry.address))) {
      return callback(new Error(NOT_PUBLIC), []);
    }
    if (options.all) return callback(null, addresses);
    callback(null, first.address, first.family);
  });
};

/** Never throws: a refused host, network error or timeout comes back as `status: null`. */
export function createWebhookSender(): WebhookSender {
  return {
    post(url, rawBody, headers) {
      return new Promise((resolve) => {
        const fail = (error: string) => resolve({ status: null, error });
        const host = new URL(url).hostname.replace(/^\[|\]$/g, '');
        // An IP literal skips the DNS lookup, so it is checked here.
        if (isIP(host) !== 0 && !isPublicAddress(host)) return fail(NOT_PUBLIC);

        const outgoing = request(
          url,
          {
            method: 'POST',
            lookup: publicLookup,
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
