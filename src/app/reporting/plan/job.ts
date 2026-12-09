import type { Config } from '@/config/getConfig';
import type { Queryable } from '@/infra/db/types';
import { createReportingDeps } from '../deps';
import { planReports, type PlanReportsResult } from './use-case';

export function runPlanReports(
  db: Queryable,
  config: Config,
  clock?: () => Date,
): Promise<PlanReportsResult> {
  return planReports(createReportingDeps(db, config, clock).plan);
}
