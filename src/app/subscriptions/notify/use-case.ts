import type { SubscriptionChannel } from '@/domain/entities/subscription';
import { isAlertable, nextAttemptAt } from '@/domain/subscriptions/alert';
import { toPublicThreat } from '@/domain/subscriptions/public-threat';
import type { AlertQueue, AlertSender } from './ports';

export interface NotifySubscribersDeps {
  alerts: AlertQueue;
  senders: Record<SubscriptionChannel, AlertSender>;
  batchSize: number;
  now(): Date;
}

export interface NotifySubscribersResult {
  queued: number;
  sent: number;
  retried: number;
  failed: number;
}

/** Delivery is at least once: the message carries the delivery id so a receiver can drop repeats. */
export async function notifySubscribers(
  deps: NotifySubscribersDeps
): Promise<NotifySubscribersResult> {
  const queued = await deps.alerts.enqueueNew(deps.now());
  const result = { queued, sent: 0, retried: 0, failed: 0 };

  // Claimed one at a time, so a claim only has to outlive one send.
  for (let handled = 0; handled < deps.batchSize; handled += 1) {
    const due = await deps.alerts.claimNextDue(deps.now());
    if (due === null) break;
    const { id, attempts } = due.delivery;

    if (!isAlertable(due.threat)) {
      await deps.alerts.markFailed(id, 'threat is no longer confirmed', deps.now());
      result.failed += 1;
      continue;
    }

    const { error } = await deps.senders[due.channel].send({
      deliveryId: id,
      target: due.target,
      signingSecret: due.signingSecret,
      unsubscribeToken: due.unsubscribeToken,
      brandSlug: due.brandSlug,
      brandName: due.brandName,
      threat: toPublicThreat(due.threat),
      sentAt: deps.now(),
    });
    const now = deps.now();
    if (error === null) {
      await deps.alerts.markSent(id, now);
      result.sent += 1;
      continue;
    }

    const retryAt = nextAttemptAt(attempts + 1, now);
    if (retryAt === null) {
      await deps.alerts.markFailed(id, error, now);
      result.failed += 1;
    } else {
      await deps.alerts.retryLater(id, error, retryAt, now);
      result.retried += 1;
    }
  }

  return result;
}
