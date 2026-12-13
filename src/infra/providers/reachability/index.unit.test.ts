import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createReachabilityProbe } from '.';

let server: Server;
let port: number;
const visited: string[] = [];

beforeAll(async () => {
  server = createServer((request, response) => {
    visited.push(request.url ?? '');
    const status = Number(request.url?.slice(1)) || 200;
    response.writeHead(status, { location: '/404' }).end();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  port = (server.address() as AddressInfo).port;
});
afterAll(() => server.close());
beforeEach(() => {
  visited.length = 0;
});

/** The local server stands in for a public site. */
const probe = createReachabilityProbe(() => true);
const site = (path: string) => `http://127.0.0.1:${port}${path}`;

describe('reachability probe', () => {
  it.each([404, 410])('counts a site that keeps answering %i as down', async (status) => {
    expect(await probe.isDown(site(`/${status}`))).toBe(true);
    expect(visited).toHaveLength(3);
  });

  it.each([200, 302, 502])('counts a site answering %i as up', async (status) => {
    expect(await probe.isDown(site(`/${status}`))).toBe(false);
    expect(visited).toEqual([`/${status}`]);
  });

  it.each([
    '127.0.0.1',
    'localhost',
    '[::1]',
    '[::ffff:127.0.0.1]',
    '0.0.0.0',
    '2130706433',
    '0177.0.0.1',
    '0x7f.1',
  ])('never visits %s, and does not call it down', async (host) => {
    const guarded = createReachabilityProbe();
    expect(await guarded.isDown(`http://${host}:${port}/404`)).toBe(false);
    expect(visited).toEqual([]);
  });

  it('does not visit or call down an address that is not a web page', async () => {
    expect(await probe.isDown('ftp://falso.test/archivo')).toBe(false);
  });

  it('tries both schemes for a domain indicator', async () => {
    // The local server only speaks http, as a site without a certificate would.
    expect(await probe.isDown(`127.0.0.1:${port}/200`)).toBe(false);
    expect(await probe.isDown(`127.0.0.1:${port}/404`)).toBe(true);
  });
});
