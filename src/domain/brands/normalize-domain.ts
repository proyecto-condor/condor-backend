const DOMAIN_PATTERN =
  /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export function reactivateDefanged(input: string): string {
  return input
    .replace(/\[\.\]/gi, '.')
    .replace(/^hxxps:/i, 'https:')
    .replace(/^hxxp:/i, 'http:');
}

export function normalizeDomain(input: string): string | null {
  let value = input.trim().toLowerCase();
  if (value.length === 0) return null;

  value = reactivateDefanged(value);
  value = value.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  value = value.split(/[/?#\s]/)[0] ?? '';
  value = value.replace(/^[^@]*@/, '');
  value = value.replace(/:\d+$/, '');
  value = value.replace(/\.+$/, '');
  value = value.replace(/^www\./, '');

  if (value.length === 0) return null;

  let hostname: string;
  try {
    hostname = new URL(`http://${value}`).hostname;
  } catch {
    return null;
  }

  hostname = hostname.replace(/\.+$/, '');
  return DOMAIN_PATTERN.test(hostname) ? hostname : null;
}

export function normalizeDomains(inputs: readonly string[]): string[] {
  const domains = new Set<string>();
  for (const input of inputs) {
    const normalized = normalizeDomain(input);
    if (normalized) domains.add(normalized);
  }
  return [...domains];
}
