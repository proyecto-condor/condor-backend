import { describe, expect, it } from 'vitest';
import type { Threat } from '@/domain/entities/threat';
import type { Destination } from '@/domain/reporting/destinations';
import { planReports, type PlanReportsDeps } from '../use-case';

const now = new Date('2026-12-09T12:00:00.000Z');

const humanThreat: Threat = {
  id: 'thr_1',
  indicator: 'https://pago-emcali.com.co/login',
  domain: 'pago-emcali.com.co',
  type: 'phishing',
  brandSlug: 'emcali',
  country: 'CO',
  status: 'confirmed',
  confirmedByHuman: true,
  firstSeen: new Date('2026-11-22T00:00:00.000Z'),
  confirmedAt: new Date('2026-11-23T00:00:00.000Z'),
  downAt: null,
  createdAt: new Date('2026-11-22T00:00:00.000Z'),
  updatedAt: new Date('2026-11-23T00:00:00.000Z'),
  deletedAt: null,
};

function setup(threats: Threat[]) {
  const enqueued: { threatId: string; destinations: readonly Destination[]; now: Date }[] = [];
  let rdapLookups = 0;

  const deps: PlanReportsDeps = {
    threats: { listReportable: async () => threats },
    brands: {
      findBySlug: async () => ({
        slug: 'emcali',
        name: 'Emcali',
        securityContact: { email: 'seg@emcali.example', source: 'https://emcali.example' },
      }),
    },
    rdap: {
      lookup: async () => {
        rdapLookups += 1;
        return null;
      },
    },
    reports: {
      enqueue: async (threatId, destinations, enqueuedAt) => {
        enqueued.push({ threatId, destinations, now: enqueuedAt });
        return destinations.length;
      },
      claimNext: async () => null,
      release: async () => {},
      markSent: async () => {},
      markFailed: async () => {},
      requeue: async () => {},
      markResolvedByThreat: async () => {},
      countSentToday: async () => 0,
    },
    authorityContacts: { CO: 'denuncias@colcert.example' },
    now: () => now,
  };

  return { deps, enqueued, lookups: () => rdapLookups };
}

describe('planReports', () => {
  it('plans destinations only for threats confirmed by a human', async () => {
    const { deps, enqueued, lookups } = setup([
      humanThreat,
      { ...humanThreat, id: 'thr_2', confirmedByHuman: false },
      { ...humanThreat, id: 'thr_3', status: 'down' },
    ]);

    const result = await planReports(deps);

    expect(result).toEqual({ threats: 1, planned: 3 });
    expect(lookups()).toBe(1);
    expect(enqueued).toHaveLength(1);
    expect(enqueued[0]?.threatId).toBe('thr_1');
    expect(enqueued[0]?.now).toBe(now);
    expect(enqueued[0]?.destinations.map((destination) => destination.kind)).toEqual([
      'brand',
      'google-safe-browsing',
      'authority',
    ]);
  });
});
