import nodemailer from 'nodemailer';
import type { VerificationMessage } from '@/domain/subscriptions/verification-message';

export function createSubscriptionMailer(config: { url: string; from: string; webUrl: string }) {
  const transport = nodemailer.createTransport(config.url);
  const link = (action: string, token: string) =>
    `${config.webUrl}/${action}?token=${encodeURIComponent(token)}`;

  return {
    async send(message: VerificationMessage): Promise<{ error: string | null }> {
      try {
        await transport.sendMail({
          from: config.from,
          to: message.target,
          subject: `Confirma las alertas de ${message.brandName}`,
          text: [
            `Pidieron recibir en este correo las alertas de ${message.brandName} de Proyecto Cóndor.`,
            `Para confirmar (vence en 48 horas): ${link('verify', message.verifyToken)}`,
            `Si no lo pediste, ignora este mensaje. Para cancelar: ${link('delete', message.unsubscribeToken)}`,
          ].join('\n\n'),
        });
        return { error: null };
      } catch (error) {
        return { error: error instanceof Error ? error.message : 'smtp error' };
      }
    },
  };
}
