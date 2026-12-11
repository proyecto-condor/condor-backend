import { describe, expect, it } from 'vitest';
import type { Subscription } from '@/domain/entities/subscription';
import { canResendVerification, isVerificationExpired } from './verification';

const sentAt = new Date('2026-12-10T00:00:00.000Z');
const after = (minutes: number) => new Date(sentAt.getTime() + minutes * 60_000);
const pending: Subscription = {
  id: 'sub_1',
  brandId: 'brd_1',
  channel: 'email',
  target: 'soc@example.com',
  pendingKey: 'soc@example.com',
  verifyTokenHash: 'hash',
  unsubscribeToken: 'token',
  signingSecret: 'secret',
  verificationSentAt: sentAt,
  verifiedAt: null,
  createdAt: sentAt,
  updatedAt: sentAt,
  deletedAt: null,
};

describe('verification rules', () => {
  it('expires after 48 hours', () => {
    expect(isVerificationExpired(pending, after(48 * 60))).toBe(false);
    expect(isVerificationExpired(pending, after(48 * 60 + 1))).toBe(true);
  });

  it('allows a resend only after the cooldown', () => {
    expect(canResendVerification(pending, after(9))).toBe(false);
    expect(canResendVerification(pending, after(10))).toBe(true);
  });

  it('never resends to a verified subscription', () => {
    expect(canResendVerification({ ...pending, verifiedAt: sentAt }, after(60))).toBe(false);
  });
});
