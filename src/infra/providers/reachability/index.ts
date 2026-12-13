import { request as requestHttp } from 'node:http';
import { request as requestHttps } from 'node:https';
import { isPublicAddress } from '../public-network/public-address';
import { isPrivateLiteral, NOT_PUBLIC, publicLookup } from '../public-network/public-lookup';

const ATTEMPTS = 3;
const TIMEOUT_MS = 8_000;
const GONE_STATUSES = new Set([404, 410]);

type Probe = 'up' | 'gone' | 'unreachable' | 'refused';

/** A domain indicator has no scheme, and the site may answer on either one. */
const urlsOf = (indicator: string) =>
  indicator.includes('://') ? [indicator] : [`https://${indicator}`, `http://${indicator}`];

export function createReachabilityProbe(isPublic = isPublicAddress) {
  const lookup = publicLookup(isPublic);

  function probe(indicator: string): Promise<Probe> {
    return new Promise((resolve) => {
      const url = URL.parse(indicator);
      const request =
        url?.protocol === 'https:' ? requestHttps : url?.protocol === 'http:' ? requestHttp : null;
      if (!url || !request || isPrivateLiteral(url.hostname, isPublic)) return resolve('refused');
      url.username = '';
      url.password = '';

      const outgoing = request(
        url,
        { lookup, agent: false, signal: AbortSignal.timeout(TIMEOUT_MS) },
        (response) => {
          // Only the status matters: the page of a reported site is never downloaded.
          response.destroy();
          resolve(GONE_STATUSES.has(response.statusCode ?? 0) ? 'gone' : 'up');
        }
      );
      outgoing.on('error', (error) =>
        resolve(error.message === NOT_PUBLIC ? 'refused' : 'unreachable')
      );
      outgoing.end();
    });
  }

  async function isUrlDown(url: string): Promise<boolean> {
    for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
      const result = await probe(url);
      // A refused address was never visited, so nothing says the site is down: it stays listed.
      if (result === 'up' || result === 'refused') return false;
    }
    return true;
  }

  return {
    async isDown(indicator: string): Promise<boolean> {
      for (const url of urlsOf(indicator)) {
        if (!(await isUrlDown(url))) return false;
      }
      return true;
    },
  };
}
