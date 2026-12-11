import { describe, expect, it } from 'vitest';
import { parseWebhookUrl } from './webhook-url';

describe('parseWebhookUrl', () => {
  it('normalizes a public https URL', () => {
    expect(parseWebhookUrl('https://Hooks.Example.com/condor#x')).toBe(
      'https://hooks.example.com/condor'
    );
  });

  it.each([
    'http://hooks.example.com',
    'https://hooks.example.com:8443',
    'https://user:pass@hooks.example.com',
    'https://127.0.0.1',
    'https://2130706433',
    'https://[::1]',
    'https://localhost',
    'https://db.internal',
    'https://printer.local.',
    'https://intranet',
    'not a url',
  ])('rejects %s', (value) => {
    expect(parseWebhookUrl(value)).toBeNull();
  });
});
