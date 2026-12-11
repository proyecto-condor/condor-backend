import type { VerificationMessage } from '@/domain/subscriptions/verification-message';
import type { WebhookSender } from '.';

export function createWebhookVerificationSender(options: { sender: WebhookSender }) {
  return {
    async send(message: VerificationMessage): Promise<{ error: string | null }> {
      // Anyone can POST to the endpoint, so this message carries no secret: the signing secret
      // and unsubscribe token come back only from `POST /subscriptions/verify`.
      const rawBody = JSON.stringify({
        type: 'subscription.verify',
        brand: message.brandName,
        verifyToken: message.verifyToken,
      });
      const { error } = await options.sender.post(message.target, rawBody, {
        'content-type': 'application/json',
      });
      return { error };
    },
  };
}
