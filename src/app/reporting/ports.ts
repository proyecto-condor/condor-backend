import type { DestinationKind, Report } from '@/domain/entities/report';
import type { Threat } from '@/domain/entities/threat';
import type { BrandSummary, Destination, RdapInfo } from '@/domain/reporting/destinations';

export interface ThreatListPort {
  listReportable(): Promise<Threat[]>;
}

export interface ThreatReaderPort {
  getById(id: string): Promise<Threat | null>;
}

export interface TrackableThreatsPort {
  listActive(): Promise<Threat[]>;
  markDown(id: string, now: Date): Promise<void>;
}

export interface BrandDirectoryPort {
  findBySlug(slug: string): Promise<BrandSummary | null>;
}

export interface RdapPort {
  lookup(domain: string): Promise<RdapInfo | null>;
}

export interface ReportQueuePort {
  enqueue(threatId: string, destinations: readonly Destination[], now: Date): Promise<number>;
  /** Takes queued reports for this run only: each one must be settled or released. */
  claimQueued(limit: number, now: Date): Promise<Report[]>;
  release(id: string, now: Date): Promise<void>;
  markSent(id: string, now: Date): Promise<void>;
  markFailed(id: string, error: string, now: Date): Promise<void>;
  requeue(id: string, error: string, now: Date): Promise<void>;
  markResolvedByThreat(threatId: string, now: Date): Promise<void>;
  countSentToday(kind: DestinationKind, now: Date): Promise<number>;
}

export interface ReporterPort {
  supports(kind: DestinationKind): boolean;
  send(report: Report, threat: Threat): Promise<{ ok: boolean; error?: string }>;
}

export interface ReachabilityPort {
  isDown(url: string): Promise<boolean>;
}
