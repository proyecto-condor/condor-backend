export type ThreatType = 'phishing' | 'malware';

export type ThreatStatus = 'suspected' | 'confirmed' | 'down' | 'false_positive';

export type ThreatCountry = 'CO' | 'EC';

export interface Threat {
  id: string;
  indicator: string;
  domain: string;
  type: ThreatType;
  brandSlug: string;
  country: ThreatCountry;
  status: ThreatStatus;
  confirmedByHuman: boolean;
  firstSeen: Date;
  confirmedAt: Date | null;
  downAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
