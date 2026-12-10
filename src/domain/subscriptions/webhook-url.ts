import { isIP } from 'node:net';

const PRIVATE_SUFFIXES = ['.localhost', '.local', '.internal', '.home.arpa'];

export function parseWebhookUrl(value: string): string | null {
  const url = URL.parse(value);
  if (url === null) return null;

  const host = url.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '');
  const isAllowed =
    url.protocol === 'https:' &&
    url.port === '' &&
    url.username === '' &&
    url.password === '' &&
    isIP(host) === 0 &&
    host.includes('.') &&
    !PRIVATE_SUFFIXES.some((suffix) => host.endsWith(suffix));

  url.hash = '';
  return isAllowed ? url.href : null;
}
