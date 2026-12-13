import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { AlertMessage } from '@/domain/subscriptions/alert-message';
import { createWebhookAlertSender } from './alert';
import { createWebhookSenderFake } from './fake';

const message: AlertMessage = {
  deliveryId: 'alr_1',
  target: 'https://hooks.example.com/condor',
  signingSecret: 'secret',
  unsubscribeToken: 'unsubscribe',
  brandSlug: 'emcali',
  brandName: 'Emcali',
  threat: {
    domain: 'pagos.example.test',
    type: 'phishing',
    status: 'confirmed',
    firstSeen: new Date('2026-12-10T00:00:00.000Z'),
    confirmedAt: new Date('2026-12-12T12:00:00.000Z'),
    downAt: null,
  },
  sentAt: new Date('2026-12-12T12:01:00.000Z'),
};

describe('webhook alert sender', () => {
  it('posts the threat, signed so the receiver can check it came from us', async () => {
    const sender = createWebhookSenderFake();

    await createWebhookAlertSender({ sender }).send(message);

    const [delivery] = sender.sent;
    const body = delivery?.rawBody ?? '';
    const timestamp = delivery?.headers['x-condor-timestamp'];
    const expected = createHmac('sha256', 'secret').update(`${timestamp}.${body}`).digest('hex');
    expect(delivery?.headers['x-condor-signature']).toBe(`sha256=${expected}`);
    expect(JSON.parse(body)).toMatchObject({ type: 'threat.confirmed', id: 'alr_1' });
    expect(body).not.toContain('unsubscribe');
    expect(body).not.toContain('secret');
  });

  it('reports a failed delivery', async () => {
    const sender = createWebhookSenderFake({ fail: true });

    const result = await createWebhookAlertSender({ sender }).send(message);

    expect(result.error).toBe('fake webhook failure');
  });
});
