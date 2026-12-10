import { DomainError } from '@/domain/errors';
import type { SubscriptionRemoval } from './ports';

export interface DeleteSubscriptionDeps {
  subscriptions: SubscriptionRemoval;
  now(): Date;
}

export async function deleteSubscription(
  input: { token: string },
  deps: DeleteSubscriptionDeps
): Promise<void> {
  if (!(await deps.subscriptions.deleteByUnsubscribeToken(input.token, deps.now()))) {
    throw new DomainError('notFound', 'subscription not found');
  }
}
