import { describe, expect, it } from 'vitest';
import type { Threat } from '@/domain/entities/threat';
import { isAlertable, nextAttemptAt } from './alert';

const confirmed = { status: 'confirmed', confirmedByHuman: true, deletedAt: null } as Threat;

describe('isAlertable', () => {
  it('accepts a threat a human confirmed', () => {
    expect(isAlertable(confirmed)).toBe(true);
  });

  it.each([
    { status: 'suspected' },
    { status: 'down' },
    { status: 'false_positive' },
    { confirmedByHuman: false },
    { deletedAt: new Date() },
  ] as Partial<Threat>[])('rejects %j', (change) => {
    expect(isAlertable({ ...confirmed, ...change })).toBe(false);
  });
});

describe('nextAttemptAt', () => {
  const now = new Date('2026-12-12T12:00:00.000Z');

  it('waits longer after each failure', () => {
    const waits = [1, 2, 3, 4].map(
      (failures) => (nextAttemptAt(failures, now)!.getTime() - now.getTime()) / 60_000
    );
    expect(waits).toEqual([5, 30, 120, 720]);
  });

  it('gives up after the fifth failure', () => {
    expect(nextAttemptAt(5, now)).toBeNull();
  });
});
