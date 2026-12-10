import { randomBytes } from 'node:crypto';
import { ulid } from 'ulid';
import type { Config } from '@/config/getConfig';
import { createBrandStore } from '@/infra/db/stores/brand-store';
import { createSubscriptionStore } from '@/infra/db/stores/subscription-store';
import type { Queryable } from '@/infra/db/types';
import { createSubscriptionMailer } from '@/infra/providers/smtp/subscription-mailer';
import { createSubscriptionMailerFake } from '@/infra/providers/smtp/subscription-mailer-fake';
import { createWebhookSender } from '@/infra/providers/webhooks';
import { createWebhookSenderFake } from '@/infra/providers/webhooks/fake';
import { createWebhookVerificationSender } from '@/infra/providers/webhooks/verification';
import type { CreateSubscriptionDeps } from './use-case';

export function createSubscriptionCreateDeps(
  db: Queryable,
  config: Config
): CreateSubscriptionDeps {
  const fake = config.providersMode === 'fake';
  const now = () => new Date();

  return {
    brands: createBrandStore(db),
    subscriptions: createSubscriptionStore(db),
    senders: {
      email: fake
        ? createSubscriptionMailerFake()
        : createSubscriptionMailer({
            url: config.smtpUrl,
            from: config.smtpFrom,
            webUrl: config.subscriptionWebUrl,
          }),
      webhook: createWebhookVerificationSender({
        sender: fake ? createWebhookSenderFake() : createWebhookSender(),
        now,
      }),
    },
    newId: () => `sub_${ulid()}`,
    newToken: () => randomBytes(32).toString('base64url'),
    now,
  };
}
