import type { Subscription, SubscriptionChannel } from '@/domain/entities/subscription';
import { DomainError } from '@/domain/errors';
import {
  canResendVerification,
  MAX_PENDING_PER_TARGET,
  PENDING_WINDOW_MS,
} from '@/domain/subscriptions/verification';
import { pendingKey } from '@/domain/subscriptions/pending-key';
import { parseWebhookUrl } from '@/domain/subscriptions/webhook-url';
import { hashToken } from '@/lib/hash-token';
import type { BrandLookup, SubscriptionRequests, VerificationSender } from './ports';

export interface CreateSubscriptionDeps {
  brands: BrandLookup;
  subscriptions: SubscriptionRequests;
  senders: Record<SubscriptionChannel, VerificationSender>;
  newId(): string;
  newToken(): string;
  now(): Date;
}

export interface CreateSubscriptionInput {
  brandSlug: string;
  channel: SubscriptionChannel;
  target: string;
}

/** `deliveryError` is for logs only: the public answer never changes, so nobody learns who is subscribed. */
export async function createSubscription(
  input: CreateSubscriptionInput,
  deps: CreateSubscriptionDeps
): Promise<{ deliveryError: string | null }> {
  const nothingSent = { deliveryError: null };
  const target =
    input.channel === 'email' ? input.target.trim().toLowerCase() : parseWebhookUrl(input.target);
  if (target === null) throw new DomainError('invalid', 'webhook URL must be public https');

  const brand = await deps.brands.findBySlug(input.brandSlug);
  if (brand === null) throw new DomainError('notFound', 'unknown brand');

  const now = deps.now();
  const existing = await deps.subscriptions.findActive(brand.id, input.channel, target);
  if (existing !== null && !canResendVerification(existing, now)) return nothingSent;

  const since = new Date(now.getTime() - PENDING_WINDOW_MS);
  const key = pendingKey(input.channel, target);
  if ((await deps.subscriptions.countPending(key, since)) >= MAX_PENDING_PER_TARGET) {
    return nothingSent;
  }

  const verifyToken = deps.newToken();
  const subscription: Subscription = existing ?? {
    id: deps.newId(),
    brandId: brand.id,
    channel: input.channel,
    target,
    pendingKey: key,
    verifyTokenHash: hashToken(verifyToken),
    unsubscribeToken: deps.newToken(),
    signingSecret: deps.newToken(),
    verificationSentAt: now,
    verifiedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  if (existing !== null) {
    await deps.subscriptions.renewVerification(existing.id, hashToken(verifyToken), now);
  } else if (!(await deps.subscriptions.insert(subscription))) {
    return nothingSent;
  }

  const { error } = await deps.senders[input.channel].send({
    target,
    brandName: brand.name,
    verifyToken,
    unsubscribeToken: subscription.unsubscribeToken,
  });
  return { deliveryError: error };
}
