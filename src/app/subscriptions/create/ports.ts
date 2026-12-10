import type { Subscription, SubscriptionChannel } from '@/domain/entities/subscription';
import type { VerificationMessage } from '@/domain/subscriptions/verification-message';

export interface BrandLookup {
  findBySlug(slug: string): Promise<{ id: string; name: string } | null>;
}

export interface SubscriptionRequests {
  findActive(
    brandId: string,
    channel: SubscriptionChannel,
    target: string
  ): Promise<Subscription | null>;
  countPending(pendingKey: string, since: Date): Promise<number>;
  insert(subscription: Subscription): Promise<boolean>;
  renewVerification(id: string, verifyTokenHash: string, now: Date): Promise<void>;
}

export interface VerificationSender {
  send(message: VerificationMessage): Promise<{ error: string | null }>;
}
