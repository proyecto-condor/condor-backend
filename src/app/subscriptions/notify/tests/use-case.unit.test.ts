import { describe, expect, it } from 'vitest';
import type { Threat } from '@/domain/entities/threat';
import type { AlertMessage, DueAlert } from '@/domain/subscriptions/alert-message';
import { notifySubscribers, type NotifySubscribersDeps } from '../use-case';

const now = new Date('2026-12-12T12:00:00.000Z');

const threat: Threat = {
  id: 'thr_1',
  indicator: 'https://pagos.example.test/login?doc=123',
  domain: 'pagos.example.test',
  type: 'phishing',
  brandSlug: 'emcali',
  country: 'CO',
  status: 'confirmed',
  confirmedByHuman: true,
  firstSeen: now,
  confirmedAt: now,
  downAt: null,
  createdAt: now,
  updatedAt: now,
  deletedAt: null,
};

function due(id: string, overrides: Partial<DueAlert> = {}, attempts = 0): DueAlert {
  return {
    delivery: { id, attempts },
    channel: 'email',
    target: 'soc@example.com',
    signingSecret: 'secret',
    unsubscribeToken: 'unsubscribe',
    brandSlug: 'emcali',
    brandName: 'Emcali',
    threat,
    ...overrides,
  };
}

function setup(queue: DueAlert[], options: { error?: string; batchSize?: number } = {}) {
  const log: string[] = [];
  const messages: AlertMessage[] = [];
  const sender = (channel: string) => ({
    send: async (message: AlertMessage) => {
      messages.push(message);
      log.push(`${channel} ${message.deliveryId}`);
      return { error: options.error ?? null };
    },
  });
  const deps: NotifySubscribersDeps = {
    alerts: {
      enqueueNew: async () => queue.length,
      claimNextDue: async () => queue.shift() ?? null,
      markSent: async (id) => void log.push(`sent ${id}`),
      retryLater: async (id, _error, at) => void log.push(`retry ${id} ${at.toISOString()}`),
      markFailed: async (id, error) => void log.push(`failed ${id} ${error}`),
    },
    senders: { email: sender('email'), webhook: sender('webhook') },
    batchSize: options.batchSize ?? 10,
    now: () => now,
  };
  return { deps, log, messages };
}

describe('notifySubscribers', () => {
  it('sends each due alert through its channel and marks it sent', async () => {
    const { deps, log } = setup([due('alr_1'), due('alr_2', { channel: 'webhook' })]);

    const result = await notifySubscribers(deps);

    expect(log).toEqual(['email alr_1', 'sent alr_1', 'webhook alr_2', 'sent alr_2']);
    expect(result).toEqual({ queued: 2, sent: 2, retried: 0, failed: 0 });
  });

  it('never sends the full address of the site', async () => {
    const { deps, messages } = setup([due('alr_1')]);

    await notifySubscribers(deps);

    expect(JSON.stringify(messages)).not.toContain('doc=123');
  });

  it('does not alert about a threat that stopped being confirmed', async () => {
    const corrected = { ...threat, status: 'false_positive' as const };
    const { deps, log } = setup([due('alr_1', { threat: corrected })]);

    await notifySubscribers(deps);

    expect(log).toEqual(['failed alr_1 threat is no longer confirmed']);
  });

  it('tries again later when the send fails', async () => {
    const { deps, log } = setup([due('alr_1')], { error: 'HTTP 500' });

    const result = await notifySubscribers(deps);

    expect(log).toContain('retry alr_1 2026-12-12T12:05:00.000Z');
    expect(result.retried).toBe(1);
  });

  it('gives up after the last retry', async () => {
    const { deps, log } = setup([due('alr_1', {}, 4)], { error: 'HTTP 500' });

    await notifySubscribers(deps);

    expect(log).toContain('failed alr_1 HTTP 500');
  });

  it('stops at the batch size', async () => {
    const { deps } = setup([due('alr_1'), due('alr_2')], { batchSize: 1 });

    expect((await notifySubscribers(deps)).sent).toBe(1);
  });
});
