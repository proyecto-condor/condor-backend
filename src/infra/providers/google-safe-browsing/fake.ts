import type { DestinationKind, Report } from '@/domain/entities/report';
import type { Threat } from '@/domain/entities/threat';

export interface ReportedUrl {
  report: Report;
  threat: Threat;
}

export function createGoogleSafeBrowsingFake(options: { fail?: boolean } = {}) {
  const reported: ReportedUrl[] = [];

  return {
    reported,
    supports: (kind: DestinationKind): boolean => kind === 'google-safe-browsing',
    async send(report: Report, threat: Threat): Promise<{ ok: boolean; error?: string }> {
      reported.push({ report, threat });
      return options.fail === true
        ? { ok: false, error: 'fake google-safe-browsing failure' }
        : { ok: true };
    },
  };
}
