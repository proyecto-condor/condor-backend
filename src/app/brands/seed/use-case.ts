import { normalizeDomain } from '@/domain/brands/normalize-domain';
import type { BrandSeedInput, OfficialDomainInput } from '@/domain/brands/seed-input';
import { DomainError } from '@/domain/errors';
import { brandSeedSchema } from './dto';
import type { BrandSeedSource, BrandSeedStore } from './ports';

export interface SeedBrandsDeps {
  store: BrandSeedStore;
  source: BrandSeedSource;
  now(): Date;
}

export interface SeedBrandsResult {
  brands: number;
  domains: number;
}

export async function seedBrands(deps: SeedBrandsDeps): Promise<SeedBrandsResult> {
  const rawBrands = await deps.source.readAll();
  const seeds: BrandSeedInput[] = [];
  const domainOwners = new Map<string, string>();

  for (const raw of rawBrands) {
    const parsed = brandSeedSchema.safeParse(raw);
    if (!parsed.success) {
      throw new DomainError('invalid', `invalid brand config: ${parsed.error.message}`);
    }
    const brand = parsed.data;

    if (brand.official_domains.length > 0 && brand.official_domains_sources.length === 0) {
      throw new DomainError(
        'invalid',
        `brand ${brand.slug} declares official domains without sources`,
      );
    }

    const domains: OfficialDomainInput[] = [];
    const seenInBrand = new Set<string>();

    for (let index = 0; index < brand.official_domains.length; index += 1) {
      const rawDomain = brand.official_domains[index] ?? '';
      const domain = normalizeDomain(rawDomain);
      if (domain === null) {
        throw new DomainError('invalid', `brand ${brand.slug} has invalid domain ${rawDomain}`);
      }

      const sourceUrl = brand.official_domains_sources[index] ?? brand.official_domains_sources[0];
      if (sourceUrl === undefined) {
        throw new DomainError(
          'invalid',
          `brand ${brand.slug} declares official domains without sources`,
        );
      }

      const owner = domainOwners.get(domain);
      if (owner !== undefined && owner !== brand.slug) {
        throw new DomainError(
          'conflict',
          `official domain ${domain} is claimed by ${owner} and ${brand.slug}`,
        );
      }

      if (seenInBrand.has(domain)) continue;
      seenInBrand.add(domain);
      domainOwners.set(domain, brand.slug);
      domains.push({ domain, sourceUrl });
    }

    seeds.push({
      slug: brand.slug,
      name: brand.name,
      sector: brand.sector,
      countries: brand.countries,
      keywords: brand.keywords,
      securityContact: brand.security_contact,
      notes: brand.notes,
      domains,
    });
  }

  await deps.store.seedUpsert(seeds, deps.now());
  return { brands: seeds.length, domains: domainOwners.size };
}
