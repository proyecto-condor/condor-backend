import { describe, expect, it } from 'vitest';
import { createWebhookSender } from '.';

describe('webhook sender', () => {
  it.each(['https://127.0.0.1/', 'https://[::1]/', 'https://localhost/'])(
    'refuses to connect to %s',
    async (url) => {
      await expect(createWebhookSender().post(url, '{}', {})).resolves.toEqual({
        status: null,
        error: 'webhook host is not public',
      });
    }
  );
});
