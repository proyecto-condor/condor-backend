import { describe, expect, it } from 'vitest';
import type { Threat } from '@/domain/entities/threat';
import { trackThreats, type TrackThreatsDeps } from '../use-case';

const now = new Date('2026-12-09T12:00:00.000Z');

const threat: Threat = {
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

describe('trackThreats', () => {
  it('marks down only the sites that stopped responding', async () => {
    const markedDown: string[] = [];
    const resolved: string[] = [];

    const deps: TrackThreatsDeps = {
      threats: {
        listActive: async () => [
          threat,
          { ...threat, id: 'thr_2', indicator: 'https://pago-emcali.com.co/alive' },
        ],
        markDown: async (id) => {
          markedDown.push(id);
        },
      },
      reachability: { isDown: async (url) => url === threat.indicator },
      reports: {
        enqueue: async () => 0,
        claimNext: async () => null,
        release: async () => {},
        markSent: async () => {},
        markFailed: async () => {},
        requeue: async () => {},
        markResolvedByThreat: async (threatId) => {
          resolved.push(threatId);
        },
        countSentToday: async () => 0,
      },
      now: () => now,
    };

    const result = await trackThreats(deps);

    expect(result).toEqual({ checked: 2, down: 1 });
    expect(markedDown).toEqual(['thr_1']);
    expect(resolved).toEqual(['thr_1']);
  });
});
