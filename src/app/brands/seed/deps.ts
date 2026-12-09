import { createBrandConfigSource } from '@/infra/config/brand-config-source';
import { createBrandStore } from '@/infra/db/stores/brand-store';
import type { Queryable } from '@/infra/db/types';
import type { SeedBrandsDeps } from './use-case';

export interface SeedBrandsOptions {
  configDir: string;
}

export function createSeedBrandsDeps(db: Queryable, options: SeedBrandsOptions): SeedBrandsDeps {
  return {
    store: createBrandStore(db),
    source: createBrandConfigSource(options.configDir),
    now: () => new Date(),
  };
}
