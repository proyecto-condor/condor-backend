import { ulid } from 'ulid';
import type { CandidateSubmission } from '@/domain/entities/candidate';
import type { Queryable } from '../types';

export function createCandidateStore(db: Queryable) {
  return {
    async countCreatedSince(since: Date): Promise<number> {
      const { rows } = await db.query<{ count: number }>(
        `SELECT count(*)::int AS count FROM candidates WHERE created_at >= $1`,
        [since]
      );
      return rows[0]?.count ?? 0;
    },

    /**
     * One statement per submission, so the candidate and its outbox event are written together
     * without a transaction. `xmax = 0` marks a row this statement inserted rather than updated.
     */
    async record(submissions: readonly CandidateSubmission[], now: Date): Promise<void> {
      for (const submission of submissions) {
        await db.query(
          `WITH upserted AS (
             INSERT INTO candidates
               (id, domain, url, first_seen_hour, last_seen_hour,
                sms_reports_count, browsing_reports_count, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)
             ON CONFLICT (domain, (COALESCE(url, ''))) DO UPDATE SET
               first_seen_hour = LEAST(candidates.first_seen_hour, EXCLUDED.first_seen_hour),
               last_seen_hour = GREATEST(candidates.last_seen_hour, EXCLUDED.last_seen_hour),
               sms_reports_count = candidates.sms_reports_count + EXCLUDED.sms_reports_count,
               browsing_reports_count =
                 candidates.browsing_reports_count + EXCLUDED.browsing_reports_count,
               updated_at = EXCLUDED.updated_at
             RETURNING id, xmax = 0 AS inserted
           )
           INSERT INTO outbox (id, type, payload, next_attempt_at, created_at, updated_at)
           SELECT $9, 'candidate.found', jsonb_build_object('candidateId', id), $8, $8, $8
           FROM upserted
           WHERE inserted`,
          [
            `cnd_${ulid()}`,
            submission.domain,
            submission.url,
            submission.firstSeenHour,
            submission.lastSeenHour,
            submission.source === 'sms' ? 1 : 0,
            submission.source === 'browsing' ? 1 : 0,
            now,
            `evt_${ulid()}`,
          ]
        );
      }
    },
  };
}
