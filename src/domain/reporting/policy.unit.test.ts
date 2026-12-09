import { describe, expect, it } from 'vitest';
import type { Threat } from '../entities/threat';
import { canSend, DEFAULT_DAILY_LIMITS, isReportable } from './policy';

const baseThreat: Threat = {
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

describe('isReportable', () => {
  it('requires a confirmed threat reviewed by a human', () => {
    expect(isReportable(baseThreat)).toBe(true);
    expect(isReportable({ ...baseThreat, confirmedByHuman: false })).toBe(false);
    expect(isReportable({ ...baseThreat, status: 'suspected' })).toBe(false);
    expect(isReportable({ ...baseThreat, status: 'down' })).toBe(false);
    expect(isReportable({ ...baseThreat, status: 'false_positive' })).toBe(false);
  });
});

describe('canSend', () => {
  it('respects the daily limit per destination', () => {
    const limit = DEFAULT_DAILY_LIMITS.cloudflare;
    expect(canSend('cloudflare', limit - 1)).toBe(true);
    expect(canSend('cloudflare', limit)).toBe(false);
    expect(canSend('cloudflare', limit + 1)).toBe(false);
  });

  it('accepts custom limits', () => {
    const limits = { ...DEFAULT_DAILY_LIMITS, brand: 0 };
    expect(canSend('brand', 0, limits)).toBe(false);
  });
});
