import type { DestinationKind, Report } from '@/domain/entities/report';
import type { Threat } from '@/domain/entities/threat';

export interface GoogleSafeBrowsingConfig {
  endpoint: string;
  apiKey: string;
}

export function createGoogleSafeBrowsingReporter(config: GoogleSafeBrowsingConfig) {
  return {
    supports: (kind: DestinationKind): boolean => kind === 'google-safe-browsing',
    async send(_report: Report, threat: Threat): Promise<{ ok: boolean; error?: string }> {
      if (config.endpoint === '' || config.apiKey === '') {
        return { ok: false, error: 'google-safe-browsing not configured' };
      }
      try {
        const response = await fetch(config.endpoint, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-goog-api-key': config.apiKey,
          },
          body: JSON.stringify({ url: threat.indicator }),
        });
        return response.ok
          ? { ok: true }
          : { ok: false, error: `google-safe-browsing responded ${response.status}` };
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : 'google-safe-browsing request failed',
        };
      }
    },
  };
}
