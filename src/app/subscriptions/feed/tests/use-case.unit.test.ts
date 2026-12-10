import { describe, expect, it } from 'vitest';
import type { Threat } from '@/domain/entities/threat';
import { readBrandFeed, type SubscriptionFeedDeps } from '../use-case';

const now = new Date('2026-12-10T12:00:00.000Z');

function threat(domain: string, status: Threat['status']): Threat {
  return {
    id: `thr_${domain}`,
    indicator: `https://${domain}/login`,
    domain,
    type: 'phishing',
    brandSlug: 'nequi',
    country: 'CO',
    status,
    confirmedByHuman: true,
    firstSeen: now,
    confirmedAt: now,
    downAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

const deps: SubscriptionFeedDeps = {
  brands: { findBySlug: async (slug) => (slug === 'nequi' ? { id: 'brd_1' } : null) },
  threats: {
    listLatestByBrand: async () => [
      threat('live.test', 'confirmed'),
      threat('appealed.test', 'false_positive'),
    ],
  },
};

describe('readBrandFeed', () => {
  it('returns only the publishable threats of the brand', async () => {
    const feed = await readBrandFeed({ brandSlug: 'nequi' }, deps);
    expect(feed.map((item) => item.domain)).toEqual(['live.test']);
  });

  it('rejects an unknown brand', async () => {
    await expect(readBrandFeed({ brandSlug: 'nope' }, deps)).rejects.toMatchObject({
      kind: 'notFound',
    });
  });
});
