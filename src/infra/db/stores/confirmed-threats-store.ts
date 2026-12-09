import type { Threat, ThreatCountry, ThreatStatus, ThreatType } from '@/domain/entities/threat';
import type { Queryable } from '../types';

interface ThreatRow {
  id: string;
  indicator: string;
  domain: string;
  type: string;
  brand: string;
  country: string;
  status: string;
  confirmed_by_human: boolean;
  first_seen: Date;
  confirmed_at: Date | null;
  down_at: Date | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

const COLUMNS = `id, indicator, domain, type, brand, country, status, confirmed_by_human,
                 first_seen, confirmed_at, down_at, created_at, updated_at, deleted_at`;

function toThreat(row: ThreatRow): Threat {
  return {
    id: row.id,
    indicator: row.indicator,
    domain: row.domain,
    type: row.type as ThreatType,
    brandSlug: row.brand,
    country: row.country as ThreatCountry,
    status: row.status as ThreatStatus,
    confirmedByHuman: row.confirmed_by_human,
    firstSeen: row.first_seen,
    confirmedAt: row.confirmed_at,
    downAt: row.down_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}

export interface ConfirmedThreatsStore {
  listReportable(): Promise<Threat[]>;
  getById(id: string): Promise<Threat | null>;
  listActive(): Promise<Threat[]>;
  markDown(id: string, now: Date): Promise<void>;
}

export function createConfirmedThreatsStore(db: Queryable): ConfirmedThreatsStore {
  return {
    async listReportable() {
      const { rows } = await db.query<ThreatRow>(
        `SELECT ${COLUMNS}
         FROM threats
         WHERE status = 'confirmed' AND confirmed_by_human = true AND deleted_at IS NULL
         ORDER BY confirmed_at`,
      );
      return rows.map(toThreat);
    },

    async getById(id) {
      const { rows } = await db.query<ThreatRow>(
        `SELECT ${COLUMNS}
         FROM threats
         WHERE id = $1 AND deleted_at IS NULL`,
        [id],
      );
      const row = rows[0];
      return row === undefined ? null : toThreat(row);
    },

    async listActive() {
      const { rows } = await db.query<ThreatRow>(
        `SELECT ${COLUMNS}
         FROM threats t
         WHERE t.status = 'confirmed'
           AND t.deleted_at IS NULL
           AND EXISTS (
             SELECT 1 FROM reports r
             WHERE r.threat_id = t.id AND r.status = 'sent'
           )
         ORDER BY t.confirmed_at`,
      );
      return rows.map(toThreat);
    },

    async markDown(id, now) {
      await db.query(
        `UPDATE threats
         SET status = 'down', down_at = $1, updated_at = $1
         WHERE id = $2 AND status = 'confirmed'`,
        [now, id],
      );
    },
  };
}
