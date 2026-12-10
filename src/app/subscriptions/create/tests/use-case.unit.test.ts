import { describe, expect, it } from 'vitest';
import type { Subscription } from '@/domain/entities/subscription';
import type { VerificationMessage } from '@/domain/subscriptions/verification-message';
import { hashToken } from '@/lib/hash-token';
import { createSubscription, type CreateSubscriptionDeps } from '../use-case';

const now = new Date('2026-12-10T12:00:00.000Z');

function subscription(overrides: Partial<Subscription> = {}): Subscription {
  return {
    id: 'sub_old',
    brandId: 'brd_1',
    channel: 'email',
    target: 'soc@example.com',
    pendingKey: 'soc@example.com',
    verifyTokenHash: 'old-hash',
    unsubscribeToken: 'old-unsubscribe',
    signingSecret: 'old-secret',
    verificationSentAt: new Date('2026-12-10T11:00:00.000Z'),
    verifiedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  };
}

function setup(options: { existing?: Subscription; pending?: number; inserted?: boolean } = {}) {
  const inserted: Subscription[] = [];
  const counted: string[] = [];
  const renewed: [string, string][] = [];
  const emails: VerificationMessage[] = [];
  const webhooks: VerificationMessage[] = [];
  let tokens = 0;
  const deps: CreateSubscriptionDeps = {
    brands: {
      findBySlug: async (slug) => (slug === 'nequi' ? { id: 'brd_1', name: 'Nequi' } : null),
    },
    subscriptions: {
      findActive: async () => options.existing ?? null,
      countPending: async (key) => {
        counted.push(key);
        return options.pending ?? 0;
      },
      insert: async (item) => {
        inserted.push(item);
        return options.inserted ?? true;
      },
      renewVerification: async (id, hash) => void renewed.push([id, hash]),
    },
    senders: {
      email: {
        send: async (message) => {
          emails.push(message);
          return { error: null };
        },
      },
      webhook: {
        send: async (message) => {
          webhooks.push(message);
          return { error: 'HTTP 500' };
        },
      },
    },
    newId: () => 'sub_new',
    newToken: () => `token-${(tokens += 1)}`,
    now: () => now,
  };
  return { deps, inserted, counted, renewed, emails, webhooks };
}

const email = { brandSlug: 'nequi', channel: 'email', target: ' SOC@Example.com ' } as const;
const webhook = {
  brandSlug: 'nequi',
  channel: 'webhook',
  target: 'https://hooks.example.com/c',
} as const;

describe('createSubscription', () => {
  it('stores only the hash of the verification token it sends', async () => {
    const { deps, inserted, emails, webhooks } = setup();
    await createSubscription(email, deps);

    expect(inserted).toEqual([
      expect.objectContaining({
        id: 'sub_new',
        target: 'soc@example.com',
        verifyTokenHash: hashToken('token-1'),
        verifiedAt: null,
      }),
    ]);
    expect(emails[0]?.verifyToken).toBe('token-1');
    expect(webhooks).toEqual([]);
  });

  it('limits pending requests per receiver, not per exact URL', async () => {
    const { deps, counted } = setup();
    await createSubscription({ ...webhook, target: 'https://hooks.example.com/c?a=2' }, deps);
    expect(counted).toEqual(['hooks.example.com']);
  });

  it('reports a failed delivery to the caller', async () => {
    const { deps } = setup();
    await expect(createSubscription(webhook, deps)).resolves.toEqual({ deliveryError: 'HTTP 500' });
  });

  it('rejects a webhook that points inside a network', async () => {
    const { deps, inserted } = setup();
    await expect(
      createSubscription({ ...webhook, target: 'https://169.254.169.254/' }, deps)
    ).rejects.toMatchObject({ kind: 'invalid' });
    expect(inserted).toEqual([]);
  });

  it('rejects an unknown brand', async () => {
    const { deps } = setup();
    await expect(createSubscription({ ...email, brandSlug: 'nope' }, deps)).rejects.toMatchObject({
      kind: 'notFound',
    });
  });

  it('resends a new token to a pending subscription, keeping its unsubscribe token', async () => {
    const { deps, inserted, renewed, emails } = setup({ existing: subscription() });
    await createSubscription(email, deps);

    expect(inserted).toEqual([]);
    expect(renewed).toEqual([['sub_old', hashToken('token-1')]]);
    expect(emails[0]?.unsubscribeToken).toBe('old-unsubscribe');
  });

  it.each([
    ['already verified', { existing: subscription({ verifiedAt: now }) }],
    ['just sent', { existing: subscription({ verificationSentAt: now }) }],
    ['too many pending for the target', { pending: 5 }],
    ['lost a concurrent insert', { inserted: false }],
  ])('sends nothing when %s', async (_name, options) => {
    const { deps, emails } = setup(options);
    await createSubscription(email, deps);
    expect(emails).toEqual([]);
  });
});
