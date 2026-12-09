import type { DestinationKind, Report } from '@/domain/entities/report';
import type { Threat } from '@/domain/entities/threat';

export interface ReportedDomain {
  report: Report;
  threat: Threat;
}

export function createCloudflareFake(options: { fail?: boolean } = {}) {
  const reported: ReportedDomain[] = [];

  return {
    reported,
    supports: (kind: DestinationKind): boolean => kind === 'cloudflare',
    async send(report: Report, threat: Threat): Promise<{ ok: boolean; error?: string }> {
      reported.push({ report, threat });
      return options.fail === true
        ? { ok: false, error: 'fake cloudflare failure' }
        : { ok: true };
    },
  };
}
