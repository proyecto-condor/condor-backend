import { normalizeDomain } from './normalize-domain';

export interface OfficialDomainEntry {
  brandSlug: string;
  domain: string;
}

export interface OfficialDomainMatch {
  official: boolean;
  brandSlug?: string;
}

export function isOfficialDomain(
  input: string,
  entries: readonly OfficialDomainEntry[],
): OfficialDomainMatch {
  const target = normalizeDomain(input);
  if (!target) return { official: false };

  for (const entry of entries) {
    const domain = normalizeDomain(entry.domain);
    if (!domain) continue;
    if (target === domain || target.endsWith(`.${domain}`)) {
      return { official: true, brandSlug: entry.brandSlug };
    }
  }

  return { official: false };
}
