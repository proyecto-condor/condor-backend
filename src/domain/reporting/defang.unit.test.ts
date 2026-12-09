import { describe, expect, it } from 'vitest';
import { defang } from './defang';

describe('defang', () => {
  it('disables scheme and dots in a URL', () => {
    expect(defang('https://pago-emcali.com.co/login')).toBe(
      'hxxps://pago-emcali[.]com[.]co/login',
    );
  });

  it('handles http and bare domains', () => {
    expect(defang('http://fake-bank.example')).toBe('hxxp://fake-bank[.]example');
    expect(defang('fake-bank.example')).toBe('fake-bank[.]example');
  });

  it('is idempotent', () => {
    const once = defang('https://pago-emcali.com.co');
    expect(defang(once)).toBe(once);
  });

  it('leaves no raw dot-separated host', () => {
    expect(defang('https://a.b.c/path')).not.toMatch(/a\.b\.c/);
  });
});
