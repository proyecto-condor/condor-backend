import type { WebhookSender } from '.';

export function createWebhookSenderFake(options: { fail?: boolean } = {}) {
  const sent: { url: string; rawBody: string; headers: Record<string, string> }[] = [];

  return {
    sent,
    post: (async (url, rawBody, headers) => {
      sent.push({ url, rawBody, headers });
      return options.fail === true
        ? { status: null, error: 'fake webhook failure' }
        : { status: 200, error: null };
    }) satisfies WebhookSender['post'],
  };
}
