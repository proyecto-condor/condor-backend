import type { BrandSector, Country, SecurityContact } from '../entities/brand';

export interface OfficialDomainInput {
  domain: string;
  sourceUrl: string;
}

export interface BrandSeedInput {
  slug: string;
  name: string;
  sector: BrandSector;
  countries: Country[];
  keywords: string[];
  securityContact: SecurityContact | null;
  notes: string | null;
  domains: OfficialDomainInput[];
}
