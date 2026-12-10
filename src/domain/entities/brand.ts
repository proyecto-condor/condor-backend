export const BRAND_SECTORS = [
  'bank',
  'wallet',
  'cooperative',
  'finance',
  'payments',
  'insurance',
  'health',
  'utility',
  'telecom',
  'government',
  'retail',
  'other',
] as const;

export type BrandSector = (typeof BRAND_SECTORS)[number];

export const COUNTRIES = ['CO', 'EC'] as const;

export type Country = (typeof COUNTRIES)[number];

export interface SecurityContact {
  email?: string;
  url?: string;
  source: string;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  sector: BrandSector;
  countries: Country[];
  keywords: string[];
  securityContact: SecurityContact | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface BrandDomain {
  id: string;
  brandId: string;
  domain: string;
  sourceUrl: string;
  createdAt: Date;
  updatedAt: Date;
}
