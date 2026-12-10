import { createSubscriptionStore } from '@/infra/db/stores/subscription-store';
import type { Queryable } from '@/infra/db/types';
import type { DeleteSubscriptionDeps } from './use-case';

export function createSubscriptionDeleteDeps(db: Queryable): DeleteSubscriptionDeps {
  return { subscriptions: createSubscriptionStore(db), now: () => new Date() };
}
