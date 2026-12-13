import type { Config } from '@/config/getConfig';
import type { Queryable } from '@/infra/db/types';
import { createNotifySubscribersDeps } from './deps';
import { notifySubscribers, type NotifySubscribersResult } from './use-case';

export function runNotifySubscribers(
  db: Queryable,
  config: Config,
  clock?: () => Date
): Promise<NotifySubscribersResult> {
  return notifySubscribers(createNotifySubscribersDeps(db, config, clock));
}
