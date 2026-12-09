import type { DestinationKind, Report } from '@/domain/entities/report';
import type { Threat } from '@/domain/entities/threat';

const KINDS: DestinationKind[] = ['brand', 'registrar', 'hosting', 'authority'];

export interface SentEmail {
  report: Report;
  threat: Threat;
}

export function createSmtpFake(options: { fail?: boolean } = {}) {
  const sent: SentEmail[] = [];

  return {
    sent,
    supports: (kind: DestinationKind): boolean => KINDS.includes(kind),
    async send(report: Report, threat: Threat): Promise<{ ok: boolean; error?: string }> {
      sent.push({ report, threat });
      return options.fail === true ? { ok: false, error: 'fake smtp failure' } : { ok: true };
    },
  };
}
