import type { DestinationKind } from '@/domain/entities/report';
import {
  canSend,
  isReportable,
  MAX_SEND_ATTEMPTS,
  type DailyLimits,
} from '@/domain/reporting/policy';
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
  retried: number;
}

export async function sendReports(deps: SendReportsDeps): Promise<SendReportsResult> {
  const sentToday = new Map<DestinationKind, number>();
  let sent = 0;
  let failed = 0;
  let deferred = 0;
  let retried = 0;
  const overLimit: string[] = [];

  // Claimed one at a time, so a claim only has to outlive one send.
  for (let handled = 0; handled < deps.batchSize; handled += 1) {
    const report = await deps.reports.claimNext(deps.now());
    if (report === null) break;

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

    const kind = report.destinationKind;
    const count =
      sentToday.get(kind) ?? (await deps.reports.countSentToday(kind, deps.now()));
    sentToday.set(kind, count);
    if (!canSend(kind, count, deps.limits)) {
      overLimit.push(report.id);
      deferred += 1;
      continue;
    }

    const result = await reporter.send(report, threat);
    if (result.ok) {
      await deps.reports.markSent(report.id, deps.now());
      sentToday.set(kind, count + 1);
      sent += 1;
    } else if (report.attempts + 1 < MAX_SEND_ATTEMPTS) {
      await deps.reports.requeue(report.id, result.error ?? 'unknown error', deps.now());
      retried += 1;
    } else {
      await deps.reports.markFailed(report.id, result.error ?? 'unknown error', deps.now());
      failed += 1;
    }
  }

  // Released only now, so this run does not claim them again.
  for (const id of overLimit) await deps.reports.release(id, deps.now());

  return { sent, failed, deferred, retried };
}
