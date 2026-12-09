import type { RdapInfo } from '@/domain/reporting/destinations';

export interface RdapConfig {
  baseUrl: string;
}

interface RdapEntity {
  roles?: string[];
  vcardArray?: unknown;
  entities?: RdapEntity[];
}

interface RdapDocument {
  entities?: RdapEntity[];
}

interface VcardValues {
  name: string | null;
  emails: string[];
}

function flatten(entities: RdapEntity[] | undefined): RdapEntity[] {
  const all: RdapEntity[] = [];
  const walk = (list: RdapEntity[] | undefined): void => {
    for (const entity of list ?? []) {
      all.push(entity);
      walk(entity.entities);
    }
  };
  walk(entities);
  return all;
}

function vcardValues(entity: RdapEntity): VcardValues {
  const values: VcardValues = { name: null, emails: [] };
  if (!Array.isArray(entity.vcardArray)) return values;
  const properties = entity.vcardArray[1];
  if (!Array.isArray(properties)) return values;

  for (const property of properties) {
    if (!Array.isArray(property)) continue;
    const name = property[0];
    const value = property[3];
    if (typeof value !== 'string') continue;
    if (name === 'fn') values.name = value;
    if (name === 'email') values.emails.push(value);
  }
  return values;
}

function parseRdap(document: RdapDocument): RdapInfo {
  const entities = flatten(document.entities);
  let registrar: string | null = null;
  let registrarAbuse: string | null = null;
  let abuse: string | null = null;
  let isCloudflare = false;

  for (const entity of entities) {
    const values = vcardValues(entity);
    const name = (values.name ?? '').toLowerCase();
    const roles = entity.roles ?? [];

    if (name.includes('cloudflare')) isCloudflare = true;

    if (roles.includes('registrar') && registrar === null) {
      registrar = values.name;
      registrarAbuse = values.emails[0] ?? null;
    }
    if (roles.includes('abuse') && abuse === null) {
      abuse = values.emails[0] ?? null;
    }
  }

  return {
    registrar,
    registrarAbuseContact: registrarAbuse ?? abuse,
    hosting: isCloudflare ? 'Cloudflare' : null,
    hostingAbuseContact: null,
    ip: [],
    isCloudflare,
  };
}

export function createRdapProvider(config: RdapConfig) {
  return {
    async lookup(domain: string): Promise<RdapInfo | null> {
      try {
        const base = config.baseUrl.replace(/\/$/, '');
        const response = await fetch(`${base}/${encodeURIComponent(domain)}`, {
          headers: { accept: 'application/rdap+json' },
          signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) return null;
        const document = (await response.json()) as RdapDocument;
        return parseRdap(document);
      } catch {
        return null;
      }
    },
  };
}
