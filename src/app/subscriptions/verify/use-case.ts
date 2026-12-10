import { DomainError } from '@/domain/errors';
import { isVerificationExpired } from '@/domain/subscriptions/verification';
import { hashToken } from '@/lib/hash-token';
import type { PendingSubscriptions } from './ports';

export interface VerifySubscriptionDeps {
  subscriptions: PendingSubscriptions;
  now(): Date;
}

export async function verifySubscription(
  input: { token: string },
  deps: VerifySubscriptionDeps
): Promise<void> {
  const subscription = await deps.subscriptions.findByVerifyTokenHash(hashToken(input.token));
  if (subscription === null || subscription.deletedAt !== null) {
    throw new DomainError('notFound', 'subscription not found');
  }
  if (subscription.verifiedAt !== null) return;

  const now = deps.now();
  if (isVerificationExpired(subscription, now)) {
    throw new DomainError('invalid', 'verification expired, subscribe again');
  }
  await deps.subscriptions.markVerified(subscription.id, now);
}
