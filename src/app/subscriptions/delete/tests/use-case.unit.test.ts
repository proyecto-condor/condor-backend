import { describe, expect, it } from 'vitest';
import { deleteSubscription } from '../use-case';

const deps = {
  subscriptions: { deleteByUnsubscribeToken: async (token: string) => token === 'known' },
  now: () => new Date('2026-12-10T12:00:00.000Z'),
};

describe('deleteSubscription', () => {
  it('accepts a known unsubscribe token', async () => {
    await expect(deleteSubscription({ token: 'known' }, deps)).resolves.toBeUndefined();
  });

  it('rejects an unknown one', async () => {
    await expect(deleteSubscription({ token: 'nope' }, deps)).rejects.toMatchObject({
      kind: 'notFound',
    });
  });
});
