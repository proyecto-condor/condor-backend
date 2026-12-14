import type { CandidateSource, CandidateSubmission } from '@/domain/entities/candidate';

export interface CandidateItem {
  domain: string;
  url: string | null;
  hour: Date;
}

/** One submission per (domain, url): repeating an item in a request does not add reports. */
export function mergeSubmissions(
  items: readonly CandidateItem[],
  source: CandidateSource
): CandidateSubmission[] {
  const byKey = new Map<string, CandidateSubmission>();
  for (const item of items) {
    const key = `${item.domain} ${item.url ?? ''}`;
    const seen = byKey.get(key);
    byKey.set(key, {
      domain: item.domain,
      url: item.url,
      source,
      firstSeenHour: seen && seen.firstSeenHour < item.hour ? seen.firstSeenHour : item.hour,
      lastSeenHour: seen && seen.lastSeenHour > item.hour ? seen.lastSeenHour : item.hour,
    });
  }
  return [...byKey.values()];
}
