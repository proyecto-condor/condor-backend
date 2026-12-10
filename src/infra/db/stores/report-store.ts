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

export interface ReportStore {
  enqueue(threatId: string, destinations: readonly Destination[], now: Date): Promise<number>;
  nextQueued(limit: number): Promise<Report[]>;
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

    async nextQueued(limit) {
      const { rows } = await db.query<ReportRow>(
        `SELECT id, threat_id, destination_kind, destination, status, attempts,
                last_error, sent_at, created_at, updated_at, deleted_at
         FROM reports
         WHERE status = 'queued' AND deleted_at IS NULL
         ORDER BY created_at
         LIMIT $1
         FOR UPDATE SKIP LOCKED`,
        [limit],
      );
      return rows.map(toReport);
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
         WHERE threat_id = $2 AND status IN ('queued', 'sent', 'failed')`,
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
