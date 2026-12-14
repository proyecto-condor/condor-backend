const MAX_URL_LENGTH = 2048;

/** The URL without userinfo or fragment, only if it is http(s) on `domain` or a subdomain. */
export function parseCandidateUrl(value: string, domain: string): string | null {
  if (value.length > MAX_URL_LENGTH) return null;

  const url = URL.parse(value);
  if (url === null || (url.protocol !== 'http:' && url.protocol !== 'https:')) return null;

  const host = url.hostname.replace(/\.$/, '');
  if (host !== domain && !host.endsWith(`.${domain}`)) return null;

  url.username = '';
  url.password = '';
  url.hash = '';
  return url.href.length > MAX_URL_LENGTH ? null : url.href;
}
