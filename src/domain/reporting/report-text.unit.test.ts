import { describe, expect, it } from 'vitest';
import type { Threat } from '../entities/threat';
import { renderReportText } from './report-text';

const threat: Threat = {
  id: 'thr_1',
  indicator: 'https://pago-emcali.com.co/login',
  domain: 'pago-emcali.com.co',
  type: 'phishing',
  brandSlug: 'emcali',
  country: 'CO',
  status: 'confirmed',
  confirmedByHuman: true,
  firstSeen: new Date('2026-11-22T00:00:00.000Z'),
  confirmedAt: new Date('2026-11-23T00:00:00.000Z'),
  downAt: null,
  createdAt: new Date('2026-11-22T00:00:00.000Z'),
  updatedAt: new Date('2026-11-23T00:00:00.000Z'),
  deletedAt: null,
};

describe('renderReportText', () => {
  it('shows the site defanged in human text (RE-2)', () => {
    const text = renderReportText(threat);

    expect(text).toContain('hxxps://pago-emcali[.]com[.]co/login');
    expect(text).not.toContain('https://pago-emcali.com.co');
    expect(text).not.toContain('pago-emcali.com.co');
  });

  it('includes type, brand, country and dates', () => {
    const text = renderReportText(threat);

    expect(text).toContain('Tipo: phishing');
    expect(text).toContain('Marca suplantada: emcali');
    expect(text).toContain('País: CO');
    expect(text).toContain('Primera vez visto: 2026-11-22');
    expect(text).toContain('Confirmado: 2026-11-23');
  });
});
