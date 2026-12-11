import { describe, expect, it } from 'vitest';
import { getConfig } from './getConfig';

describe('getConfig', () => {
  it('defaults to fake providers and a public RDAP base', () => {
    const config = getConfig({});

    expect(config.providersMode).toBe('fake');
    expect(config.rdapBaseUrl).toBe('https://rdap.org/domain');
    expect(config.authorityContacts).toEqual({});
  });

  it('reads provider configuration from the environment', () => {
    const config = getConfig({
      PROVIDERS_MODE: 'real',
      SMTP_URL: 'smtp://localhost:1025',
      SMTP_FROM: 'condor@example.org',
      GOOGLE_SAFE_BROWSING_URL: 'https://safe.example/report',
      GOOGLE_SAFE_BROWSING_KEY: 'key',
      CLOUDFLARE_ABUSE_URL: 'https://cloudflare.example/report',
      CLOUDFLARE_TOKEN: 'token',
      RDAP_BASE_URL: 'https://rdap.example/domain',
      SUBSCRIPTION_WEB_URL: 'https://condor.example/suscripciones',
      CO_AUTHORITY_CONTACT: 'denuncias@colcert.example',
    });

    expect(config.providersMode).toBe('real');
    expect(config.smtpFrom).toBe('condor@example.org');
    expect(config.authorityContacts.CO).toBe('denuncias@colcert.example');
    expect(config.subscriptionWebUrl).toBe('https://condor.example/suscripciones');
  });

  it('fails fast when real providers lack their settings', () => {
    expect(() => getConfig({ PROVIDERS_MODE: 'real', SMTP_URL: 'smtp://localhost:1025' })).toThrow(
      /required with real providers/,
    );
  });

  it('rejects an invalid provider mode', () => {
    expect(() => getConfig({ PROVIDERS_MODE: 'sometimes' })).toThrow(/invalid configuration/);
  });
});
