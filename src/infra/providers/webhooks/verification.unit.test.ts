import { describe, expect, it } from 'vitest';
import { createWebhookSenderFake } from './fake';
import { createWebhookVerificationSender } from './verification';

const message = {
  target: 'https://hooks.example.com/condor',
  brandName: 'Nequi',
  verifyToken: 'verify',
  unsubscribeToken: 'unsubscribe',
};

describe('webhook verification sender', () => {
  it('posts only the verify token, never a secret', async () => {
    const sender = createWebhookSenderFake();

    await createWebhookVerificationSender({ sender }).send(message);

    const [delivery] = sender.sent;
    expect(JSON.parse(delivery?.rawBody ?? '{}')).toEqual({
      type: 'subscription.verify',
      brand: 'Nequi',
      verifyToken: 'verify',
    });
  });
});
