import type { BrandSeedInput } from '@/domain/brands/seed-input';

export interface BrandSeedStore {
  seedUpsert(brands: readonly BrandSeedInput[], now: Date): Promise<void>;
}

export interface BrandSeedSource {
  readAll(): Promise<unknown[]>;
}
