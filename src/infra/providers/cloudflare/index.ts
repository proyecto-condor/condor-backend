import type { DestinationKind, Report } from '@/domain/entities/report';
import type { Threat } from '@/domain/entities/threat';

export interface CloudflareConfig {
  endpoint: string;
  token: string;
}

export function createCloudflareReporter(config: CloudflareConfig) {
  return {
    supports: (kind: DestinationKind): boolean => kind === 'cloudflare',
    async send(_report: Report, threat: Threat): Promise<{ ok: boolean; error?: string }> {
      if (config.endpoint === '' || config.token === '') {
        return { ok: false, error: 'cloudflare not configured' };
      }
      try {
        const response = await fetch(config.endpoint, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${config.token}`,
          },
          body: JSON.stringify({
            domain: threat.domain,
            url: threat.indicator,
            type: threat.type,
          }),
        });
        return response.ok
          ? { ok: true }
          : { ok: false, error: `cloudflare responded ${response.status}` };
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : 'cloudflare request failed',
        };
      }
    },
  };
}
