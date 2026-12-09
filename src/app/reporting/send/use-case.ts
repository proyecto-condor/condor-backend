import type { DestinationKind } from '@/domain/entities/report';
import { canSend, isReportable, type DailyLimits } from '@/domain/reporting/policy';
import type { ReportQueuePort, ReporterPort, ThreatReaderPort } from '../ports';

export interface SendReportsDeps {
  reports: ReportQueuePort;
  threats: ThreatReaderPort;
  reporters: ReporterPort[];
  limits: DailyLimits;
  batchSize: number;
  now(): Date;
}

export interface SendReportsResult {
  sent: number;
  failed: number;
  deferred: number;
}

export async function sendReports(deps: SendReportsDeps): Promise<SendReportsResult> {
  const queued = await deps.reports.nextQueued(deps.batchSize);
  const used = new Map<DestinationKind, number>();
  let sent = 0;
  let failed = 0;
  let deferred = 0;

  for (const report of queued) {
    const threat = await deps.threats.getById(report.threatId);
    if (threat === null) {
      await deps.reports.markFailed(report.id, 'threat not found', deps.now());
      failed += 1;
      continue;
    }

    if (!isReportable(threat)) {
      await deps.reports.markFailed(
        report.id,
        'threat is not confirmed by a human',
        deps.now(),
      );
      failed += 1;
      continue;
    }

    const reporter = deps.reporters.find((candidate) => candidate.supports(report.destinationKind));
    if (reporter === undefined) {
      await deps.reports.markFailed(
        report.id,
        `no reporter for ${report.destinationKind}`,
        deps.now(),
      );
      failed += 1;
      continue;
    }

    const usedToday = await deps.reports.countSentToday(report.destinationKind, deps.now());
    const alreadyUsed = used.get(report.destinationKind) ?? 0;
    if (!canSend(report.destinationKind, usedToday + alreadyUsed, deps.limits)) {
      deferred += 1;
      continue;
    }

    const result = await reporter.send(report, threat);
    if (result.ok) {
      await deps.reports.markSent(report.id, deps.now());
      used.set(report.destinationKind, alreadyUsed + 1);
      sent += 1;
    } else {
      await deps.reports.markFailed(report.id, result.error ?? 'unknown error', deps.now());
      failed += 1;
    }
  }

  return { sent, failed, deferred };
}
