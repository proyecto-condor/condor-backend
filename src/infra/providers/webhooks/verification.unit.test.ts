import { describe, expect, it } from 'vitest';
import { signWebhook } from '@/lib/webhook-signature';
import { createWebhookSenderFake } from './fake';
import { createWebhookVerificationSender } from './verification';

const message = {
  target: 'https://hooks.example.com/condor',
  brandName: 'Nequi',
  verifyToken: 'verify',
  unsubscribeToken: 'unsubscribe',
  signingSecret: 'secret',
};

describe('webhook verification sender', () => {
  it('posts the tokens signed over the exact body sent', async () => {
    const sender = createWebhookSenderFake();
    const now = () => new Date('2026-12-10T12:00:00.000Z');

    await createWebhookVerificationSender({ sender, now }).send(message);

    const [delivery] = sender.sent;
    expect(JSON.parse(delivery?.rawBody ?? '{}')).toMatchObject({ verifyToken: 'verify' });
    expect(delivery?.headers['x-condor-signature']).toBe(
      signWebhook('secret', now().getTime() / 1000, delivery?.rawBody ?? '')
    );
  });
});
