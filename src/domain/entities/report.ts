export type DestinationKind =
  | 'brand'
  | 'google-safe-browsing'
  | 'cloudflare'
  | 'registrar'
  | 'hosting'
  | 'authority';

export type ReportStatus = 'queued' | 'sending' | 'sent' | 'failed' | 'resolved' | 'skipped';

export interface Report {
  id: string;
  threatId: string;
  destinationKind: DestinationKind;
  destination: string | null;
  status: ReportStatus;
  attempts: number;
  lastError: string | null;
  sentAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
