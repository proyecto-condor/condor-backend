import type { RdapInfo } from '@/domain/reporting/destinations';

export function createRdapFake(options: { result?: RdapInfo | null } = {}) {
  const lookups: string[] = [];
  return {
    lookups,
    async lookup(domain: string): Promise<RdapInfo | null> {
      lookups.push(domain);
      return options.result ?? null;
    },
  };
}
