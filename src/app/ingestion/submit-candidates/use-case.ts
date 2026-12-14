import { isOfficialDomain, type OfficialDomainEntry } from '@/domain/brands/official';
import { DomainError } from '@/domain/errors';
import { isRecentHour } from './candidate-hour';
import type { SubmitCandidatesRequest } from './dto';
import { type CandidateItem, mergeSubmissions } from './merge-submissions';
import type { CandidateIntake, OfficialDomains } from './ports';

/** Caps what anonymous apps can add to the analysis queue: every new candidate costs a sandbox visit. */
export const MAX_NEW_CANDIDATES_PER_HOUR = 1000;
const HOUR_MS = 60 * 60 * 1000;

export interface SubmitCandidatesDeps {
  brands: OfficialDomains;
  candidates: CandidateIntake;
  now(): Date;
}

function isOfficial(item: CandidateItem, entries: readonly OfficialDomainEntry[]): boolean {
  const hosts = item.url === null ? [item.domain] : [item.domain, new URL(item.url).hostname];
  return hosts.some((host) => isOfficialDomain(host, entries).official);
}

export async function submitCandidates(
  input: SubmitCandidatesRequest,
  deps: SubmitCandidatesDeps
): Promise<{ accepted: number }> {
  const now = deps.now();
  if (!input.items.every((item) => isRecentHour(item.hour, now))) {
    throw new DomainError('invalid', 'hour is in the future or older than 7 days');
  }

  const official = await deps.brands.officialDomains();
  const items = input.items.filter((item) => !isOfficial(item, official));
  const accepted = { accepted: input.items.length };
  if (items.length === 0) return accepted;

  const since = new Date(now.getTime() - HOUR_MS);
  if ((await deps.candidates.countCreatedSince(since)) >= MAX_NEW_CANDIDATES_PER_HOUR) {
    throw new DomainError('tooManyRequests', 'candidate intake is full, retry later');
  }

  await deps.candidates.record(mergeSubmissions(items, input.source), now);
  return accepted;
}
