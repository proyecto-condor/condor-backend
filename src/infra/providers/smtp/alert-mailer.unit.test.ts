import { describe, expect, it } from 'vitest';
import type { AlertMessage } from '@/domain/subscriptions/alert-message';
import { renderAlertEmail } from './alert-mailer';

const message: AlertMessage = {
  deliveryId: 'alr_1',
  target: 'soc@example.com',
  signingSecret: 'secret',
  unsubscribeToken: 'a b',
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

describe('renderAlertEmail', () => {
  const email = renderAlertEmail(message, 'https://condor.example.com');

  it('writes the malicious address defanged, everywhere', () => {
    expect(`${email.subject}\n${email.text}`).toContain('pagos[.]example[.]test');
    expect(`${email.subject}\n${email.text}`).not.toContain('pagos.example.test');
  });

  it('offers to stop the alerts and never shows the signing secret', () => {
    expect(email.text).toContain('https://condor.example.com/delete?token=a%20b');
    expect(email.text).not.toContain('secret');
  });
});
