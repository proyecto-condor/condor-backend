import type { Config } from '@/config/getConfig';
import type { Queryable } from '@/infra/db/types';
import { createReportingDeps } from '../deps';
import { trackThreats, type TrackThreatsResult } from './use-case';

export function runTrackThreats(
  db: Queryable,
  config: Config,
  clock?: () => Date,
): Promise<TrackThreatsResult> {
  return trackThreats(createReportingDeps(db, config, clock).track);
}
