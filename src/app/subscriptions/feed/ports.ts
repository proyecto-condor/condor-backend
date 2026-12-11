import type { Threat } from '@/domain/entities/threat';

export interface BrandLookup {
  findBySlug(slug: string): Promise<{ id: string } | null>;
}

export interface BrandThreats {
  listLatestByBrand(brandSlug: string, limit: number): Promise<Threat[]>;
}
