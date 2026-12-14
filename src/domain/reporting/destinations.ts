import type { SecurityContact } from '../entities/brand';
import type { DestinationKind } from '../entities/report';
import type { Threat, ThreatCountry } from '../entities/threat';
import { isReportable } from './policy';

export interface RdapInfo {
  registrar: string | null;
  registrarAbuseContact: string | null;
  hosting: string | null;
  hostingAbuseContact: string | null;
  ip: string[];
  isCloudflare: boolean;
}

export interface BrandSummary {
  slug: string;
  name: string;
  securityContact: SecurityContact | null;
}

export interface Destination {
  kind: DestinationKind;
  address: string | null;
  reason: string;
}

export interface PlanDestinationsInput {
  threat: Threat;
  brand: BrandSummary | null;
  rdap: RdapInfo | null;
  authorityContacts: Partial<Record<ThreatCountry, string>>;
}

export function planDestinations(input: PlanDestinationsInput): Destination[] {
  const { threat, brand, rdap, authorityContacts } = input;
  if (!isReportable(threat)) return [];

  const destinations: Destination[] = [];
  const seen = new Set<string>();
  const add = (destination: Destination): void => {
    const key = `${destination.kind}:${destination.address ?? ''}`;
    if (seen.has(key)) return;
    seen.add(key);
    destinations.push(destination);
  };

  const brandContact = brand?.securityContact ?? null;
  const brandAddress = brandContact?.email ?? brandContact?.url ?? null;
  if (brandAddress !== null) {
    add({ kind: 'brand', address: brandAddress, reason: 'contacto de seguridad de la marca' });
  }

  add({
    kind: 'google-safe-browsing',
    address: null,
    reason: 'toda amenaza confirmada se reporta a Google Safe Browsing',
  });

  if (rdap !== null) {
    const hosting = (rdap.hosting ?? '').toLowerCase();
    if (rdap.isCloudflare || hosting.includes('cloudflare')) {
      add({ kind: 'cloudflare', address: null, reason: 'the site is behind Cloudflare' });
    }
    if (rdap.registrarAbuseContact !== null) {
      add({
        kind: 'registrar',
        address: rdap.registrarAbuseContact,
        reason: 'registrar abuse contact (RDAP)',
      });
    }
    if (rdap.hostingAbuseContact !== null) {
      add({
        kind: 'hosting',
        address: rdap.hostingAbuseContact,
        reason: 'hosting abuse contact (RDAP)',
      });
    }
  }

  const authority = authorityContacts[threat.country];
  if (authority !== undefined) {
    add({
      kind: 'authority',
      address: authority,
      reason: `competent authority for ${threat.country}`,
    });
  }

  return destinations;
}
