import type { Subscription } from '@/domain/entities/subscription';

const LIFETIME_MS = 48 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 10 * 60 * 1000;
export const PENDING_WINDOW_MS = 24 * 60 * 60 * 1000;
export const MAX_PENDING_PER_TARGET = 5;

export function isVerificationExpired(subscription: Subscription, now: Date): boolean {
  return now.getTime() - subscription.verificationSentAt.getTime() > LIFETIME_MS;
}

export function canResendVerification(subscription: Subscription, now: Date): boolean {
  if (subscription.verifiedAt !== null) return false;
  return now.getTime() - subscription.verificationSentAt.getTime() >= RESEND_COOLDOWN_MS;
}
