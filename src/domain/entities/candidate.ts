export const CANDIDATE_SOURCES = ['sms', 'browsing'] as const;

export type CandidateSource = (typeof CANDIDATE_SOURCES)[number];

export interface Candidate {
  id: string;
  domain: string;
  url: string | null;
  firstSeenHour: Date;
  lastSeenHour: Date;
  smsReportsCount: number;
  browsingReportsCount: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

/** What one request reports about one (domain, url): it becomes or updates a `Candidate`. */
export interface CandidateSubmission {
  domain: string;
  url: string | null;
  source: CandidateSource;
  firstSeenHour: Date;
  lastSeenHour: Date;
}
