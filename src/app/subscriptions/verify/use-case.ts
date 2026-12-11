import { DomainError } from '@/domain/errors';
import { isVerificationExpired } from '@/domain/subscriptions/verification';
import { hashToken } from '@/lib/hash-token';
import type { PendingSubscriptions } from './ports';

export interface VerifySubscriptionDeps {
  subscriptions: PendingSubscriptions;
  now(): Date;
}

/** Webhook credentials travel only here: this answer reaches whoever holds a genuine token. */
export interface VerifySubscriptionResult {
  webhook: { signingSecret: string; unsubscribeToken: string } | null;
}

export async function verifySubscription(
  input: { token: string },
  deps: VerifySubscriptionDeps
): Promise<VerifySubscriptionResult> {
  const subscription = await deps.subscriptions.findByVerifyTokenHash(hashToken(input.token));
  if (subscription === null || subscription.deletedAt !== null) {
    throw new DomainError('notFound', 'subscription not found');
  }

  if (subscription.verifiedAt === null) {
    const now = deps.now();
    if (isVerificationExpired(subscription, now)) {
      throw new DomainError('invalid', 'verification expired, subscribe again');
    }
    await deps.subscriptions.markVerified(subscription.id, now);
  }

  return {
    webhook:
      subscription.channel === 'webhook'
        ? {
            signingSecret: subscription.signingSecret,
            unsubscribeToken: subscription.unsubscribeToken,
          }
        : null,
  };
}
