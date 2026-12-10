import { createBrandStore } from '@/infra/db/stores/brand-store';
import { createBrandThreatsStore } from '@/infra/db/stores/brand-threats-store';
import type { Queryable } from '@/infra/db/types';
import type { SubscriptionFeedDeps } from './use-case';

export function createSubscriptionFeedDeps(db: Queryable): SubscriptionFeedDeps {
  return { brands: createBrandStore(db), threats: createBrandThreatsStore(db) };
}
