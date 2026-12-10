import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { brandSeedSchema } from '@/app/brands/seed/dto';
import { createBrandConfigSource } from '@/infra/config/brand-config-source';
import { isOfficialDomain } from '@/domain/brands/official';
import { matchBrand, type BrandForMatch } from '@/domain/brands/match';
import { normalizeDomain } from '@/domain/brands/normalize-domain';

const configDir = resolve(process.cwd(), 'config/brands');

describe('brand seed config', () => {
  it('has at least 20 Colombian brands and valid, unique official domains', async () => {
    const source = createBrandConfigSource(configDir);
    const configs = (await source.readAll()).map((raw) => brandSeedSchema.parse(raw));

    expect(configs.filter((config) => config.countries.includes('CO')).length).toBeGreaterThanOrEqual(20);

    const slugs = new Set(configs.map((config) => config.slug));
    expect(slugs.size).toBe(configs.length);

    const officialDomains = new Set<string>();
    for (const config of configs) {
      if (config.official_domains.length > 0) {
        expect(config.official_domains_sources.length).toBeGreaterThan(0);
      }
      for (const rawDomain of config.official_domains) {
        const domain = normalizeDomain(rawDomain);
        expect(domain, `invalid official domain in ${config.slug}: ${rawDomain}`).not.toBeNull();
        expect(officialDomains.has(domain ?? ''), `duplicate official domain: ${domain}`).toBe(false);
        officialDomains.add(domain ?? '');
      }
    }
  });

  it('never matches an official domain as a threat (BR-2)', async () => {
    const source = createBrandConfigSource(configDir);
    const configs = (await source.readAll()).map((raw) => brandSeedSchema.parse(raw));

    const brands: BrandForMatch[] = configs.map((config) => ({
      slug: config.slug,
      name: config.name,
      keywords: config.keywords,
      officialDomains: config.official_domains,
    }));
    const entries = brands.flatMap((brand) =>
      brand.officialDomains.map((domain) => ({ brandSlug: brand.slug, domain })),
    );

    for (const entry of entries) {
      expect(isOfficialDomain(entry.domain, entries).official).toBe(true);
      expect(matchBrand(entry.domain, brands)).toBeNull();
    }
  });

  it('does not attribute domains that only share a generic word with a brand', async () => {
    const source = createBrandConfigSource(configDir);
    const brands: BrandForMatch[] = (await source.readAll())
      .map((raw) => brandSeedSchema.parse(raw))
      .map((config) => ({
        slug: config.slug,
        name: config.name,
        keywords: config.keywords,
        officialDomains: config.official_domains,
      }));

    for (const domain of ['visitcolombia.com', 'bancoabc.com', 'buentiempo.co', 'pagosya.com']) {
      expect(matchBrand(domain, brands), domain).toBeNull();
    }
  });
});
