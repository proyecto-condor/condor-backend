import { describe, expect, it } from 'vitest';
import { normalizeDomain, normalizeDomains, reactivateDefanged } from './normalize-domain';

describe('normalizeDomain', () => {
  it('extracts the host from a full URL', () => {
    expect(normalizeDomain('HTTPS://Pagos-Emcali.st/login?x=1')).toBe('pagos-emcali.st');
  });

  it('removes www, port, path, query and fragment', () => {
    expect(normalizeDomain('www.bancolombia.com:443/sucursal?x=1#top')).toBe('bancolombia.com');
  });

  it('reactivates a defanged domain', () => {
    expect(normalizeDomain('hxxps://sitio-falso[.]com/ruta')).toBe('sitio-falso.com');
  });

  it('removes a trailing dot', () => {
    expect(normalizeDomain('bancolombia.com.')).toBe('bancolombia.com');
  });

  it('converts internationalized domains to punycode', () => {
    expect(normalizeDomain('españa.com')).toBe('xn--espaa-rta.com');
  });

  it('rejects values that are not domains', () => {
    expect(normalizeDomain('')).toBeNull();
    expect(normalizeDomain('   ')).toBeNull();
    expect(normalizeDomain('not a domain')).toBeNull();
    expect(normalizeDomain('http://')).toBeNull();
    expect(normalizeDomain('localhost')).toBeNull();
  });

  it('deduplicates and drops invalid inputs in a batch', () => {
    expect(normalizeDomains(['bancolombia.com', 'www.bancolombia.com', 'nope', 'BANCOLOMBIA.COM'])).toEqual([
      'bancolombia.com',
    ]);
  });
});

describe('reactivateDefanged', () => {
  it('restores dots and scheme without changing the path', () => {
    expect(reactivateDefanged('hxxps://fake-bank[.]com/login')).toBe('https://fake-bank.com/login');
  });
});
