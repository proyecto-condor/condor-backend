import type { AlertMessage } from '@/domain/subscriptions/alert-message';

export function createAlertMailerFake() {
  const sent: AlertMessage[] = [];

  return {
    sent,
    async send(message: AlertMessage): Promise<{ error: string | null }> {
      sent.push(message);
      return { error: null };
    },
  };
}
