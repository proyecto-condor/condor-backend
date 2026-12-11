import type { Threat } from '@/domain/entities/threat';
import { PUBLISHABLE_STATUSES } from '@/domain/subscriptions/public-threat';
import type { Queryable } from '../types';

export function createBrandThreatsStore(db: Queryable) {
  return {
    async listLatestByBrand(brandSlug: string, limit: number): Promise<Threat[]> {
      const { rows } = await db.query<Threat>(
        `SELECT id, indicator, domain, type, brand AS "brandSlug", country, status,
                confirmed_by_human AS "confirmedByHuman", first_seen AS "firstSeen",
                confirmed_at AS "confirmedAt", down_at AS "downAt",
                created_at AS "createdAt", updated_at AS "updatedAt", deleted_at AS "deletedAt"
         FROM threats
         WHERE brand = $1 AND confirmed_by_human = true AND status = ANY($3::text[])
           AND deleted_at IS NULL
         ORDER BY confirmed_at DESC NULLS LAST
         LIMIT $2`,
        [brandSlug, limit, PUBLISHABLE_STATUSES]
      );
      return rows;
    },
  };
}
