import { describe, expect, it } from 'vitest';
import { SubmitCandidatesRequestSchema } from '../dto';

const hour = '2026-12-13T14:00:00Z';

function parse(body: unknown) {
  return SubmitCandidatesRequestSchema.safeParse(body);
}

function sms(item: Record<string, unknown>) {
  return parse({ source: 'sms', items: [{ domain: 'pagos-banco.test', hour, ...item }] });
}

function issuePaths(body: unknown): string[] {
  const result = parse(body);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('SubmitCandidatesRequestSchema', () => {
  it('accepts the contract example and keeps only what the item says', () => {
    const result = sms({ url: 'https://pagos-banco.test/pago' });
    expect(result.success && result.data).toEqual({
      source: 'sms',
      items: [
        {
          domain: 'pagos-banco.test',
          url: 'https://pagos-banco.test/pago',
          hour: new Date(hour),
        },
      ],
    });
  });

  it('normalizes the domain to lowercase punycode', () => {
    const result = sms({ domain: 'PAGÓS-Banco.com.' });
    expect(result.success && result.data.items[0]?.domain).toBe('xn--pags-banco-ibb.com');
  });

  it('strips userinfo and fragment from the URL', () => {
    const result = sms({ url: 'https://user:secret@login.pagos-banco.test/a?b=1#otp' });
    expect(result.success && result.data.items[0]?.url).toBe(
      'https://login.pagos-banco.test/a?b=1'
    );
  });

  it('accepts a browsing item without url and with url null', () => {
    expect(
      parse({
        source: 'browsing',
        items: [
          { domain: 'raro.example', hour },
          { domain: 'otro.example', url: null, hour },
        ],
      }).success
    ).toBe(true);
  });

  it.each([
    [
      'a URL with source browsing',
      { source: 'browsing', items: [{ domain: 'a.example', url: 'https://a.example/', hour }] },
      'items.0.url',
    ],
    ['no items', { source: 'sms', items: [] }, 'items'],
    [
      'more than 50 items',
      { source: 'sms', items: Array.from({ length: 51 }, () => ({ domain: 'a.example', hour })) },
      'items',
    ],
    ['an unknown source', { source: 'email', items: [{ domain: 'a.example', hour }] }, 'source'],
    [
      'an extra field such as the sender',
      { source: 'sms', items: [{ domain: 'a.example', hour, sender: '+57 300' }] },
      'items.0',
    ],
    [
      'an extra top-level field',
      { source: 'sms', items: [{ domain: 'a.example', hour }], deviceId: 'x' },
      '',
    ],
  ])('rejects %s', (_name, body, path) => {
    expect(issuePaths(body)).toContain(path);
  });

  it.each([
    ['an IPv4 literal', '192.168.1.10'],
    ['an IPv6 literal', '[::1]'],
    ['a single label', 'localhost'],
    ['a .local name', 'printer.local'],
    ['a .internal name', 'api.internal'],
    ['a home.arpa name', 'router.home.arpa'],
    ['a .lan name', 'nas.lan'],
    ['a path', 'pagos-banco.test/pago'],
    ['a scheme', 'https://pagos-banco.test'],
    ['a port', 'pagos-banco.test:8080'],
    ['an underscore', 'pagos_banco.test'],
    ['a label over 63 characters', `${'a'.repeat(64)}.test`],
    ['more than 253 characters', `${'a.'.repeat(127)}test`],
    ['an empty string', ''],
  ])('rejects a domain with %s', (_name, domain) => {
    expect(sms({ domain }).success).toBe(false);
  });

  it.each([
    ['another host', 'https://pagos-banco.test.evil.example/'],
    ['a parent of the domain', 'https://banco.test/'],
    ['a look-alike suffix', 'https://xpagos-banco.test/'],
    ['ftp', 'ftp://pagos-banco.test/'],
    ['javascript', 'javascript:alert(1)'],
    ['no scheme', 'pagos-banco.test/pago'],
    ['more than 2048 characters', `https://pagos-banco.test/${'a'.repeat(2048)}`],
  ])('rejects a url on %s', (_name, url) => {
    expect(sms({ url }).success).toBe(false);
  });

  it.each([
    ['not truncated to the hour', '2026-12-13T14:30:00Z'],
    ['with seconds', '2026-12-13T14:00:01Z'],
    ['a date only', '2026-12-13'],
    ['not a date', 'ayer'],
  ])('rejects an hour %s', (_name, value) => {
    expect(sms({ hour: value }).success).toBe(false);
  });
});
