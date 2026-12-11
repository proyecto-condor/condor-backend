import { describe, expect, it } from 'vitest';
import type { Threat } from '@/domain/entities/threat';
import { isPublishable, toPublicThreat } from './public-threat';

const now = new Date('2026-12-10T12:00:00.000Z');
const threat: Threat = {
  id: 'thr_1',
  indicator: 'https://fake-bank.test/login?id=123',
  domain: 'fake-bank.test',
  type: 'phishing',
  brandSlug: 'nequi',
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

describe('public threats', () => {
  it.each(['confirmed', 'down'] as const)('publishes a %s threat', (status) => {
    expect(isPublishable({ ...threat, status })).toBe(true);
  });

  it.each(['suspected', 'false_positive'] as const)('hides a %s threat', (status) => {
    expect(isPublishable({ ...threat, status })).toBe(false);
  });

  it('hides a threat no human confirmed', () => {
    expect(isPublishable({ ...threat, confirmedByHuman: false })).toBe(false);
  });

  it('never exposes the full URL', () => {
    expect(JSON.stringify(toPublicThreat(threat))).not.toContain('login');
  });
});
