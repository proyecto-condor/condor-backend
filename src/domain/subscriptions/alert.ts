import type { Threat } from '@/domain/entities/threat';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const RETRY_WAITS_MS = [5 * MINUTE_MS, 30 * MINUTE_MS, 2 * HOUR_MS, 12 * HOUR_MS];

/** A delivery claimed this long ago and never marked belongs to a worker that died. */
export const CLAIM_EXPIRY_MS = 15 * MINUTE_MS;

// A false positive is the worst bug: checked again when sending, not only when queueing.
export function isAlertable(threat: Threat): boolean {
  return threat.status === 'confirmed' && threat.confirmedByHuman && threat.deletedAt === null;
}

/** When to try again after `failures` failed sends; `null` = give up. */
export function nextAttemptAt(failures: number, now: Date): Date | null {
  const wait = RETRY_WAITS_MS[failures - 1];
  return wait === undefined ? null : new Date(now.getTime() + wait);
}
