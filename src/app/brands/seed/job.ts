import type { Queryable } from '@/infra/db/types';
import { createSeedBrandsDeps } from './deps';
import { seedBrands, type SeedBrandsResult } from './use-case';

export function runBrandSeed(db: Queryable, configDir: string): Promise<SeedBrandsResult> {
  return seedBrands(createSeedBrandsDeps(db, { configDir }));
}
