import type { Threat } from '@/domain/entities/threat';

export type PublicThreat = Pick<
  Threat,
  'domain' | 'type' | 'status' | 'firstSeen' | 'confirmedAt' | 'downAt'
>;

export function isPublishable(threat: Threat): boolean {
  return threat.confirmedByHuman && (threat.status === 'confirmed' || threat.status === 'down');
}

// The full URL stays private: its path or query can carry a victim's data.
export function toPublicThreat(threat: Threat): PublicThreat {
  const { domain, type, status, firstSeen, confirmedAt, downAt } = threat;
  return { domain, type, status, firstSeen, confirmedAt, downAt };
}
