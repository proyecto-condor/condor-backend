import type { ReachabilityPort, ReportQueuePort, TrackableThreatsPort } from '../ports';

export interface TrackThreatsDeps {
  threats: TrackableThreatsPort;
  reachability: ReachabilityPort;
  reports: ReportQueuePort;
  now(): Date;
}

export interface TrackThreatsResult {
  checked: number;
  down: number;
}

export async function trackThreats(deps: TrackThreatsDeps): Promise<TrackThreatsResult> {
  const active = await deps.threats.listActive();
  let down = 0;
  const now = deps.now();

  for (const threat of active) {
    if (await deps.reachability.isDown(threat.indicator)) {
      await deps.threats.markDown(threat.id, now);
      await deps.reports.markResolvedByThreat(threat.id, now);
      down += 1;
    }
  }

  return { checked: active.length, down };
}
