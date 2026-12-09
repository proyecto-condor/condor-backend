import { describe, expect, it } from 'vitest';
import type { Threat } from '../entities/threat';
import { planDestinations, type RdapInfo } from './destinations';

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

const rdap: RdapInfo = {
  registrar: 'Example Registrar',
  registrarAbuseContact: 'abuse@registrar.example',
  hosting: 'Amazon',
  hostingAbuseContact: 'abuse@hosting.example',
  ip: ['203.0.113.10'],
  isCloudflare: false,
};

const authorityContacts = { CO: 'denuncias@colcert.example', EC: 'denuncias@ecucert.example' };

describe('planDestinations', () => {
  it('plans nothing for a threat that is not confirmed by a human', () => {
    expect(
      planDestinations({
        threat: { ...threat, confirmedByHuman: false },
        brand: { slug: 'emcali', name: 'Emcali', securityContact: { email: 'seg@emcali.example', source: 'https://emcali.example' } },
        rdap,
        authorityContacts,
      }),
    ).toEqual([]);
  });

  it('always reports to Google and adds brand and authority when available', () => {
    const destinations = planDestinations({
      threat,
      brand: { slug: 'emcali', name: 'Emcali', securityContact: { email: 'seg@emcali.example', source: 'https://emcali.example' } },
      rdap: null,
      authorityContacts,
    });

    expect(destinations.map((destination) => destination.kind)).toEqual([
      'brand',
      'google-safe-browsing',
      'authority',
    ]);
    expect(destinations[0]?.address).toBe('seg@emcali.example');
    expect(destinations[2]?.address).toBe('denuncias@colcert.example');
  });

  it('skips the brand when there is no public security contact', () => {
    const kinds = planDestinations({
      threat,
      brand: { slug: 'emcali', name: 'Emcali', securityContact: null },
      rdap: null,
      authorityContacts,
    }).map((destination) => destination.kind);

    expect(kinds).not.toContain('brand');
  });

  it('adds registrar and hosting abuse contacts from RDAP', () => {
    const destinations = planDestinations({
      threat,
      brand: null,
      rdap,
      authorityContacts: {},
    });

    expect(destinations).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: 'registrar', address: 'abuse@registrar.example' }),
        expect.objectContaining({ kind: 'hosting', address: 'abuse@hosting.example' }),
      ]),
    );
    expect(destinations.map((destination) => destination.kind)).not.toContain('cloudflare');
  });

  it('adds Cloudflare when RDAP identifies Cloudflare as the host', () => {
    const kinds = planDestinations({
      threat,
      brand: null,
      rdap: { ...rdap, hosting: 'Cloudflare, Inc.', isCloudflare: true },
      authorityContacts: {},
    }).map((destination) => destination.kind);

    expect(kinds).toContain('cloudflare');
  });

  it('picks the authority for the threat country', () => {
    const destinations = planDestinations({
      threat: { ...threat, country: 'EC' },
      brand: null,
      rdap: null,
      authorityContacts,
    });

    expect(destinations.find((destination) => destination.kind === 'authority')?.address).toBe(
      'denuncias@ecucert.example',
    );
  });
});
