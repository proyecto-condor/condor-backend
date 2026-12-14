import type { OfficialDomainEntry } from '@/domain/brands/official';
import type { CandidateSubmission } from '@/domain/entities/candidate';

export interface OfficialDomains {
  officialDomains(): Promise<OfficialDomainEntry[]>;
}

export interface CandidateIntake {
  countCreatedSince(since: Date): Promise<number>;
  /** Upserts each submission and queues `candidate.found` for the ones seen for the first time. */
  record(submissions: readonly CandidateSubmission[], now: Date): Promise<void>;
}
