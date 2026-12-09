import { describe, expect, it } from 'vitest';
import { isOfficialDomain } from './official';

const official = [
  { brandSlug: 'bancolombia', domain: 'bancolombia.com' },
  { brandSlug: 'nequi', domain: 'nequi.com' },
];

describe('isOfficialDomain', () => {
  it('matches an official apex domain', () => {
    expect(isOfficialDomain('bancolombia.com', official)).toEqual({
      official: true,
      brandSlug: 'bancolombia',
    });
  });

  it('matches official subdomains and ignores scheme, case and www', () => {
    expect(isOfficialDomain('HTTPS://sucursal.bancolombia.com/login', official)).toEqual({
      official: true,
      brandSlug: 'bancolombia',
    });
  });

  it('never treats a lookalike as official', () => {
    expect(isOfficialDomain('bancolombia-pagos.com', official)).toEqual({ official: false });
    expect(isOfficialDomain('evilbancolombia.com', official)).toEqual({ official: false });
    expect(isOfficialDomain('bancolombia.com.evil.com', official)).toEqual({ official: false });
  });

  it('ignores invalid input', () => {
    expect(isOfficialDomain('not a domain', official)).toEqual({ official: false });
  });
});
