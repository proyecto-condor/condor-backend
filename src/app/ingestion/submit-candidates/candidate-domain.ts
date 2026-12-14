import { isIP } from 'node:net';

const MAX_DOMAIN_LENGTH = 253;
const LABEL_CHARACTERS = /^[\p{L}\p{M}\p{N}.-]+$/u;
const HOSTNAME =
  /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/;
const PRIVATE_SUFFIXES = [
  'arpa',
  'corp',
  'home',
  'internal',
  'intranet',
  'lan',
  'local',
  'localdomain',
  'localhost',
  'private',
];

/** Lowercase punycode hostname of a public-looking domain, or `null`. */
export function parseCandidateDomain(value: string): string | null {
  if (value.length === 0 || value.length > MAX_DOMAIN_LENGTH) return null;
  if (!LABEL_CHARACTERS.test(value)) return null;

  const hostname = URL.parse(`http://${value}`)?.hostname.replace(/\.$/, '');
  if (hostname === undefined || isIP(hostname) !== 0 || !HOSTNAME.test(hostname)) return null;

  const tld = hostname.slice(hostname.lastIndexOf('.') + 1);
  return PRIVATE_SUFFIXES.includes(tld) ? null : hostname;
}
