import type { ThreatCountry } from '@/domain/entities/threat';
import { planDestinations } from '@/domain/reporting/destinations';
import { isReportable } from '@/domain/reporting/policy';
import type {
  BrandDirectoryPort,
  RdapPort,
  ReportQueuePort,
  ThreatListPort,
} from '../ports';

export interface PlanReportsDeps {
  threats: ThreatListPort;
  brands: BrandDirectoryPort;
  rdap: RdapPort;
  reports: ReportQueuePort;
  authorityContacts: Partial<Record<ThreatCountry, string>>;
  now(): Date;
}

export interface PlanReportsResult {
  threats: number;
  planned: number;
}

export async function planReports(deps: PlanReportsDeps): Promise<PlanReportsResult> {
  const threats = (await deps.threats.listReportable()).filter(isReportable);
  let planned = 0;
  const now = deps.now();

  for (const threat of threats) {
    const brand = await deps.brands.findBySlug(threat.brandSlug);
    const rdap = await deps.rdap.lookup(threat.domain);
    const destinations = planDestinations({
      threat,
      brand,
      rdap,
      authorityContacts: deps.authorityContacts,
    });
    planned += await deps.reports.enqueue(threat.id, destinations, now);
  }

  return { threats: threats.length, planned };
}
