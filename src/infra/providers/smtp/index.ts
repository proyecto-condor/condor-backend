import nodemailer from 'nodemailer';
import type { DestinationKind, Report } from '@/domain/entities/report';
import type { Threat } from '@/domain/entities/threat';
import { defang } from '@/domain/reporting/defang';
import { renderReportText } from '@/domain/reporting/report-text';

const KINDS: DestinationKind[] = ['brand', 'registrar', 'hosting', 'authority'];

export interface SmtpConfig {
  url: string;
  from: string;
}

export function createSmtpReporter(config: SmtpConfig) {
  const transport = nodemailer.createTransport(config.url);

  return {
    supports: (kind: DestinationKind): boolean => KINDS.includes(kind),
    async send(report: Report, threat: Threat): Promise<{ ok: boolean; error?: string }> {
      if (report.destination === null) {
        return { ok: false, error: 'missing email destination' };
      }
      try {
        await transport.sendMail({
          from: config.from,
          to: report.destination,
          subject: `Reporte de ${threat.type}: ${defang(threat.domain)}`,
          text: renderReportText(threat),
        });
        return { ok: true };
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : 'smtp error' };
      }
    },
  };
}
