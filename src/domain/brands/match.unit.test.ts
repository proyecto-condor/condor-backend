import { describe, expect, it } from 'vitest';
import { isOfficialDomain } from './official';
import { matchBrand, type BrandForMatch } from './match';

const brands: BrandForMatch[] = [
  {
    slug: 'bancolombia',
    name: 'Bancolombia',
    keywords: ['bancolombia', 'bancolombia sa'],
    officialDomains: ['bancolombia.com'],
  },
  {
    slug: 'nequi',
    name: 'Nequi',
    keywords: ['nequi'],
    officialDomains: ['nequi.com'],
  },
];

const officialEntries = brands.flatMap((brand) =>
  brand.officialDomains.map((domain) => ({ brandSlug: brand.slug, domain })),
);

describe('matchBrand', () => {
  it('never matches an official domain or its subdomains (BR-2)', () => {
    expect(matchBrand('bancolombia.com', brands)).toBeNull();
    expect(matchBrand('sucursal.bancolombia.com', brands)).toBeNull();
    expect(matchBrand('HTTPS://www.nequi.com/login', brands)).toBeNull();
    expect(isOfficialDomain('bancolombia.com', officialEntries)).toEqual({
      official: true,
      brandSlug: 'bancolombia',
    });
  });

  it('matches typosquatting', () => {
    expect(matchBrand('bancolomba.com', brands)?.brandSlug).toBe('bancolombia');
    expect(matchBrand('bancolombiia.com', brands)?.brandSlug).toBe('bancolombia');
  });

  it('matches homoglyphs', () => {
    expect(matchBrand('banc0lombia.com', brands)?.brandSlug).toBe('bancolombia');
    expect(matchBrand('bancol0mbia.com', brands)?.brandSlug).toBe('bancolombia');
  });

  it('matches suffixes and alternative TLDs', () => {
    expect(matchBrand('bancolombia-pagos.com', brands)).toMatchObject({
      brandSlug: 'bancolombia',
      reasons: expect.arrayContaining(['lookalike']),
    });
    expect(matchBrand('bancolombia-pse.com', brands)?.score).toBeGreaterThanOrEqual(0.9);
    expect(matchBrand('nequi-co.com', brands)?.brandSlug).toBe('nequi');
    expect(matchBrand('bancolombia.co', brands)?.brandSlug).toBe('bancolombia');
  });

  it('matches a keyword inside a longer host', () => {
    expect(matchBrand('pagos-bancolombia-online.com', brands)?.reasons).toContain('keyword');
  });

  it('returns null for unrelated domains and invalid input', () => {
    expect(matchBrand('example.com', brands)).toBeNull();
    expect(matchBrand('not a domain', brands)).toBeNull();
    expect(matchBrand('', brands)).toBeNull();
  });
});
