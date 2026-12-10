import type { Config } from '@/config/getConfig';
import { DEFAULT_DAILY_LIMITS } from '@/domain/reporting/policy';
import { createBrandStore } from '@/infra/db/stores/brand-store';
import { createConfirmedThreatsStore } from '@/infra/db/stores/confirmed-threats-store';
import { createReportStore } from '@/infra/db/stores/report-store';
import type { Queryable } from '@/infra/db/types';
import { createCloudflareReporter } from '@/infra/providers/cloudflare';
import { createCloudflareFake } from '@/infra/providers/cloudflare/fake';
import { createGoogleSafeBrowsingReporter } from '@/infra/providers/google-safe-browsing';
import { createGoogleSafeBrowsingFake } from '@/infra/providers/google-safe-browsing/fake';
import { createRdapProvider } from '@/infra/providers/rdap';
import { createRdapFake } from '@/infra/providers/rdap/fake';
import { createReachabilityProbe } from '@/infra/providers/reachability';
import { createReachabilityFake } from '@/infra/providers/reachability/fake';
import { createSmtpReporter } from '@/infra/providers/smtp';
import { createSmtpFake } from '@/infra/providers/smtp/fake';
import type { ReporterPort } from './ports';
import type { PlanReportsDeps } from './plan/use-case';
import type { SendReportsDeps } from './send/use-case';
import type { TrackThreatsDeps } from './track/use-case';

export interface ReportingDeps {
  plan: PlanReportsDeps;
  send: SendReportsDeps;
  track: TrackThreatsDeps;
}

export function createReportingDeps(
  db: Queryable,
  config: Config,
  clock: () => Date = () => new Date(),
): ReportingDeps {
  const brands = createBrandStore(db);
  const threats = createConfirmedThreatsStore(db);
  const reports = createReportStore(db);
  const fake = config.providersMode === 'fake';

  const rdap = fake
    ? createRdapFake()
    : createRdapProvider({ baseUrl: config.rdapBaseUrl });

  const reporters: ReporterPort[] = fake
    ? [createSmtpFake(), createGoogleSafeBrowsingFake(), createCloudflareFake()]
    : [
        createSmtpReporter({ url: config.smtpUrl, from: config.smtpFrom }),
        createGoogleSafeBrowsingReporter({
          endpoint: config.googleSafeBrowsingUrl,
          apiKey: config.googleSafeBrowsingKey,
        }),
        createCloudflareReporter({
          endpoint: config.cloudflareAbuseUrl,
          token: config.cloudflareToken,
        }),
      ];

  const reachability = fake ? createReachabilityFake() : createReachabilityProbe();

  return {
    plan: {
      threats,
      brands,
      rdap,
      reports,
      authorityContacts: config.authorityContacts,
      now: clock,
    },
    send: {
      reports,
      threats,
      reporters,
      limits: DEFAULT_DAILY_LIMITS,
      batchSize: 50,
      now: clock,
    },
    track: {
      threats,
      reachability,
      reports,
      now: clock,
    },
  };
}
