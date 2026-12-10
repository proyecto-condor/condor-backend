import { describe, expect, it } from 'vitest';
import type { Subscription } from '@/domain/entities/subscription';
import { hashToken } from '@/lib/hash-token';
import { verifySubscription } from '../use-case';

const now = new Date('2026-12-10T12:00:00.000Z');

function setup(overrides: Partial<Subscription> = {}) {
  const verified: string[] = [];
  const subscription: Subscription = {
    id: 'sub_1',
    brandId: 'brd_1',
    channel: 'email',
    target: 'soc@example.com',
    pendingKey: 'soc@example.com',
    verifyTokenHash: hashToken('token'),
    unsubscribeToken: 'unsubscribe',
    signingSecret: 'secret',
    verificationSentAt: now,
    verifiedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  };
  const deps = {
    subscriptions: {
      findByVerifyTokenHash: async (hash: string) =>
        hash === subscription.verifyTokenHash ? subscription : null,
      markVerified: async (id: string) => void verified.push(id),
    },
    now: () => now,
  };
  return { deps, verified };
}

describe('verifySubscription', () => {
  it('verifies a pending subscription', async () => {
    const { deps, verified } = setup();
    await expect(verifySubscription({ token: 'token' }, deps)).resolves.toEqual({ webhook: null });
    expect(verified).toEqual(['sub_1']);
  });

  it('hands the webhook its signing secret only in the verify answer', async () => {
    const { deps } = setup({ channel: 'webhook', target: 'https://hooks.example.com/c' });
    await expect(verifySubscription({ token: 'token' }, deps)).resolves.toEqual({
      webhook: { signingSecret: 'secret', unsubscribeToken: 'unsubscribe' },
    });
  });

  it('is idempotent', async () => {
    const { deps, verified } = setup({ verifiedAt: now });
    await verifySubscription({ token: 'token' }, deps);
    expect(verified).toEqual([]);
  });

  it.each([
    ['unknown', {}, 'other', 'notFound'],
    ['deleted', { deletedAt: now }, 'token', 'notFound'],
    ['expired', { verificationSentAt: new Date('2026-12-01T00:00:00.000Z') }, 'token', 'invalid'],
  ])('rejects an %s subscription', async (_name, overrides, token, kind) => {
    const { deps, verified } = setup(overrides);
    await expect(verifySubscription({ token }, deps)).rejects.toMatchObject({ kind });
    expect(verified).toEqual([]);
  });
});
