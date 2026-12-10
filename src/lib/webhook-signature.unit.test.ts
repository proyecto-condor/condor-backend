import { describe, expect, it } from 'vitest';
import { signWebhook } from './webhook-signature';

describe('signWebhook', () => {
  it('signs timestamp and body with the secret', () => {
    expect(signWebhook('secret', 1, '{}')).toBe(
      'sha256=1122767b193110cfec322b6f199b599edbf608ed087f2d27afb0b97d99523908'
    );
  });
});
