import type { Config } from '@/config/getConfig';
import type { Queryable } from '@/infra/db/types';
import { createReportingDeps } from '../deps';
import { sendReports, type SendReportsResult } from './use-case';

export function runSendReports(
  db: Queryable,
  config: Config,
  clock?: () => Date,
): Promise<SendReportsResult> {
  return sendReports(createReportingDeps(db, config, clock).send);
}
