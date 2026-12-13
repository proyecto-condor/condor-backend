import nodemailer from 'nodemailer';
import { defang } from '@/domain/reporting/defang';
import type { AlertMessage } from '@/domain/subscriptions/alert-message';

const WHAT_IT_DOES = {
  phishing: 'para robar datos',
  malware: 'para instalar software malicioso',
} as const;

export function renderAlertEmail(message: AlertMessage, webUrl: string) {
  const { brandName, threat } = message;
  const address = defang(threat.domain);
  const confirmed = threat.confirmedAt?.toISOString().slice(0, 10);
  return {
    subject: `Sitio que suplanta a ${brandName}: ${address}`,
    text: [
      `Confirmamos un sitio que suplanta a ${brandName} ${WHAT_IT_DOES[threat.type]}.`,
      [`Dirección: ${address}`, confirmed && `Confirmado: ${confirmed}`].filter(Boolean).join('\n'),
      'La dirección va escrita así para que nadie la abra por error.',
      `Para dejar de recibir estas alertas: ${webUrl}/delete?token=${encodeURIComponent(message.unsubscribeToken)}`,
    ].join('\n\n'),
  };
}

export function createAlertMailer(config: { url: string; from: string; webUrl: string }) {
  const transport = nodemailer.createTransport(config.url);

  return {
    async send(message: AlertMessage): Promise<{ error: string | null }> {
      try {
        await transport.sendMail({
          from: config.from,
          to: message.target,
          ...renderAlertEmail(message, config.webUrl),
        });
        return { error: null };
      } catch (error) {
        return { error: error instanceof Error ? error.message : 'smtp error' };
      }
    },
  };
}
