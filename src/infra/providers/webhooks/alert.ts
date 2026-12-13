import type { AlertMessage } from '@/domain/subscriptions/alert-message';
import { signWebhook } from '@/lib/webhook-signature';
import type { WebhookSender } from '.';

export function createWebhookAlertSender(options: { sender: WebhookSender }) {
  return {
    async send(message: AlertMessage): Promise<{ error: string | null }> {
      // Read by machines, so the domain goes as in the public feed, not defanged.
      const rawBody = JSON.stringify({
        type: 'threat.confirmed',
        id: message.deliveryId,
        brand: message.brandSlug,
        threat: message.threat,
      });
      const timestamp = Math.floor(message.sentAt.getTime() / 1000);
      const { error } = await options.sender.post(message.target, rawBody, {
        'content-type': 'application/json',
        'x-condor-timestamp': String(timestamp),
        'x-condor-signature': signWebhook(message.signingSecret, timestamp, rawBody),
      });
      return { error };
    },
  };
}
