import { ulid } from 'ulid';
import type { DestinationKind, Report, ReportStatus } from '@/domain/entities/report';
import type { Destination } from '@/domain/reporting/destinations';
import type { Queryable } from '../types';

interface ReportRow {
  id: string;
  threat_id: string;
  destination_kind: string;
  destination: string | null;
  status: string;
  attempts: number;
  last_error: string | null;
  sent_at: Date | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

function toReport(row: ReportRow): Report {
  return {
    id: row.id,
    threatId: row.threat_id,
    destinationKind: row.destination_kind as DestinationKind,
    destination: row.destination,
    status: row.status as ReportStatus,
    attempts: row.attempts,
    lastError: row.last_error,
    sentAt: row.sent_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}

// A worker that died mid-batch leaves reports claimed; past this they are taken again.
const CLAIM_EXPIRES_MS = 15 * 60 * 1000;

export interface ReportStore {
  enqueue(threatId: string, destinations: readonly Destination[], now: Date): Promise<number>;
  claimQueued(limit: number, now: Date): Promise<Report[]>;
  release(id: string, now: Date): Promise<void>;
  markSent(id: string, now: Date): Promise<void>;
  markFailed(id: string, error: string, now: Date): Promise<void>;
  requeue(id: string, error: string, now: Date): Promise<void>;
  markResolvedByThreat(threatId: string, now: Date): Promise<void>;
  countSentToday(kind: DestinationKind, now: Date): Promise<number>;
}

export function createReportStore(db: Queryable): ReportStore {
  return {
    async enqueue(threatId, destinations, now) {
      let inserted = 0;

      for (const destination of destinations) {
        const { rows } = await db.query<{ id: string }>(
          `INSERT INTO reports
             (id, threat_id, destination_kind, destination, status, attempts, created_at, updated_at)
           VALUES ($1, $2, $3, $4, 'queued', 0, $5, $5)
           ON CONFLICT DO NOTHING
           RETURNING id`,
          [`rpt_${ulid()}`, threatId, destination.kind, destination.address, now],
        );
        inserted += rows.length;
      }

      return inserted;
    },

    // Claiming and reading are one statement, so two workers cannot take the same report.
    async claimQueued(limit, now) {
      const { rows } = await db.query<ReportRow>(
        `UPDATE reports
         SET status = 'sending', updated_at = $2
         WHERE id IN (
           SELECT id FROM reports
           WHERE (status = 'queued' OR (status = 'sending' AND updated_at < $3))
             AND deleted_at IS NULL
           ORDER BY created_at
           LIMIT $1
           FOR UPDATE SKIP LOCKED
         )
         RETURNING id, threat_id, destination_kind, destination, status, attempts,
                   last_error, sent_at, created_at, updated_at, deleted_at`,
        [limit, now, new Date(now.getTime() - CLAIM_EXPIRES_MS)],
      );
      return rows.map(toReport).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    },

    async release(id, now) {
      await db.query(
        `UPDATE reports
         SET status = 'queued', updated_at = $1
         WHERE id = $2 AND status = 'sending'`,
        [now, id],
      );
    },

    async markSent(id, now) {
      await db.query(
        `UPDATE reports
         SET status = 'sent', sent_at = $1, updated_at = $1, last_error = NULL
         WHERE id = $2`,
        [now, id],
      );
    },

    async markFailed(id, error, now) {
      await db.query(
        `UPDATE reports
         SET status = 'failed',
             attempts = attempts + 1,
             last_error = $1,
             updated_at = $2
         WHERE id = $3`,
        [error, now, id],
      );
    },

    async requeue(id, error, now) {
      await db.query(
        `UPDATE reports
         SET status = 'queued',
             attempts = attempts + 1,
             last_error = $1,
             updated_at = $2
         WHERE id = $3`,
        [error, now, id],
      );
    },

    async markResolvedByThreat(threatId, now) {
      await db.query(
        `UPDATE reports
         SET status = 'resolved', updated_at = $1
         WHERE threat_id = $2 AND status IN ('queued', 'sending', 'sent', 'failed')`,
        [now, threatId],
      );
    },

    async countSentToday(kind, now) {
      const { rows } = await db.query<{ total: string }>(
        `SELECT count(*)::text AS total
         FROM reports
         WHERE destination_kind = $1
           AND status = 'sent'
           AND sent_at >= date_trunc('day', $2::timestamptz)`,
        [kind, now],
      );
      return Number(rows[0]?.total ?? '0');
    },
  };
}
