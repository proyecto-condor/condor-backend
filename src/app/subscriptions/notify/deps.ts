import type { Config } from '@/config/getConfig';
import { createAlertDeliveryStore } from '@/infra/db/stores/alert-delivery-store';
import type { Queryable } from '@/infra/db/types';
import { createAlertMailer } from '@/infra/providers/smtp/alert-mailer';
import { createAlertMailerFake } from '@/infra/providers/smtp/alert-mailer-fake';
import { createWebhookSender } from '@/infra/providers/webhooks';
import { createWebhookAlertSender } from '@/infra/providers/webhooks/alert';
import { createWebhookSenderFake } from '@/infra/providers/webhooks/fake';
import type { NotifySubscribersDeps } from './use-case';

export function createNotifySubscribersDeps(
  db: Queryable,
  config: Config,
  clock: () => Date = () => new Date()
): NotifySubscribersDeps {
  const fake = config.providersMode === 'fake';

  return {
    alerts: createAlertDeliveryStore(db),
    senders: {
      email: fake
        ? createAlertMailerFake()
        : createAlertMailer({
            url: config.smtpUrl,
            from: config.smtpFrom,
            webUrl: config.subscriptionWebUrl,
          }),
      webhook: createWebhookAlertSender({
        sender: fake ? createWebhookSenderFake() : createWebhookSender(),
      }),
    },
    batchSize: 50,
    now: clock,
  };
}
