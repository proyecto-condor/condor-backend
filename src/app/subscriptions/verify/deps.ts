import { createSubscriptionStore } from '@/infra/db/stores/subscription-store';
import type { Queryable } from '@/infra/db/types';
import type { VerifySubscriptionDeps } from './use-case';

export function createSubscriptionVerifyDeps(db: Queryable): VerifySubscriptionDeps {
  return { subscriptions: createSubscriptionStore(db), now: () => new Date() };
}
