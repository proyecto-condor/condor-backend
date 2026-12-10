import type { VerificationMessage } from '@/domain/subscriptions/verification-message';
import { signWebhook } from '@/lib/webhook-signature';
import type { WebhookSender } from '.';

export function createWebhookVerificationSender(options: { sender: WebhookSender; now(): Date }) {
  return {
    async send(message: VerificationMessage): Promise<{ error: string | null }> {
      const rawBody = JSON.stringify({
        type: 'subscription.verify',
        brand: message.brandName,
        verifyToken: message.verifyToken,
        unsubscribeToken: message.unsubscribeToken,
        // Only whoever owns the endpoint receives the secret; the public API never returns it.
        signingSecret: message.signingSecret,
      });
      const timestamp = Math.floor(options.now().getTime() / 1000);
      const { error } = await options.sender.post(message.target, rawBody, {
        'content-type': 'application/json',
        'x-condor-timestamp': String(timestamp),
        'x-condor-signature': signWebhook(message.signingSecret, timestamp, rawBody),
      });
      return { error };
    },
  };
}
