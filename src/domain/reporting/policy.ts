import type { DestinationKind } from '../entities/report';
import type { Threat } from '../entities/threat';

export type DailyLimits = Record<DestinationKind, number>;

export const DEFAULT_DAILY_LIMITS: DailyLimits = {
  brand: 25,
  'google-safe-browsing': 200,
  cloudflare: 50,
  registrar: 25,
  hosting: 25,
  authority: 25,
};

export const MAX_SEND_ATTEMPTS = 5;

export function isReportable(threat: Threat): boolean {
  return threat.status === 'confirmed' && threat.confirmedByHuman;
}

export function canSend(
  kind: DestinationKind,
  sentToday: number,
  limits: DailyLimits = DEFAULT_DAILY_LIMITS,
): boolean {
  return sentToday < limits[kind];
}
