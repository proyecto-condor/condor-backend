import { ulid } from 'ulid';
import type { SubscriptionChannel } from '@/domain/entities/subscription';
import type { Threat } from '@/domain/entities/threat';
import { CLAIM_EXPIRY_MS } from '@/domain/subscriptions/alert';
import type { DueAlert } from '@/domain/subscriptions/alert-message';
import type { Queryable } from '../types';

const ENQUEUE_LIMIT = 500;

type DueRow = Threat & {
  deliveryId: string;
  attempts: number;
  channel: SubscriptionChannel;
  target: string;
  signingSecret: string;
  unsubscribeToken: string;
  brandName: string;
};

function toDueAlert(row: DueRow): DueAlert {
  const {
    deliveryId,
    attempts,
    channel,
    target,
    signingSecret,
    unsubscribeToken,
    brandName,
    ...threat
  } = row;
  return {
    delivery: { id: deliveryId, attempts },
    channel,
    target,
    signingSecret,
    unsubscribeToken,
    brandSlug: threat.brandSlug,
    brandName,
    threat,
  };
}

export function createAlertDeliveryStore(db: Queryable) {
  return {
    /** One delivery per subscription and threat confirmed since the subscription was verified. */
    async enqueueNew(now: Date): Promise<number> {
      const { rows: missing } = await db.query<{ subscriptionId: string; threatId: string }>(
        `SELECT s.id AS "subscriptionId", t.id AS "threatId"
         FROM threats t
         JOIN brands b ON b.slug = t.brand AND b.deleted_at IS NULL
         JOIN subscriptions s ON s.brand_id = b.id AND s.deleted_at IS NULL
           AND s.verified_at <= t.confirmed_at
         WHERE t.status = 'confirmed' AND t.confirmed_by_human = true AND t.deleted_at IS NULL
           AND NOT EXISTS (
             SELECT 1 FROM alert_deliveries d
             WHERE d.subscription_id = s.id AND d.threat_id = t.id
           )
         ORDER BY t.confirmed_at
         LIMIT $1`,
        [ENQUEUE_LIMIT]
      );

      let inserted = 0;
      for (const { subscriptionId, threatId } of missing) {
        const { rows } = await db.query<{ id: string }>(
          `INSERT INTO alert_deliveries
             (id, subscription_id, threat_id, status, next_attempt_at, created_at, updated_at)
           VALUES ($1, $2, $3, 'pending', $4, $4, $4)
           ON CONFLICT DO NOTHING
           RETURNING id`,
          [`alr_${ulid()}`, subscriptionId, threatId, now]
        );
        inserted += rows.length;
      }
      return inserted;
    },

    // One statement, so two workers never get the same delivery.
    async claimNextDue(now: Date): Promise<DueAlert | null> {
      const { rows } = await db.query<DueRow>(
        `WITH claimed AS (
           UPDATE alert_deliveries
           SET status = 'sending', updated_at = $1
           WHERE id = (
             SELECT d.id FROM alert_deliveries d
             JOIN subscriptions s ON s.id = d.subscription_id AND s.deleted_at IS NULL
             WHERE d.deleted_at IS NULL
               AND ((d.status = 'pending' AND d.next_attempt_at <= $1)
                 OR (d.status = 'sending' AND d.updated_at <= $2))
             ORDER BY d.next_attempt_at
             LIMIT 1
             FOR UPDATE OF d SKIP LOCKED
           )
           RETURNING id, subscription_id, threat_id, attempts
         )
         SELECT c.id AS "deliveryId", c.attempts, s.channel, s.target,
                s.signing_secret AS "signingSecret", s.unsubscribe_token AS "unsubscribeToken",
                b.name AS "brandName",
                t.id, t.indicator, t.domain, t.type, t.brand AS "brandSlug", t.country, t.status,
                t.confirmed_by_human AS "confirmedByHuman", t.first_seen AS "firstSeen",
                t.confirmed_at AS "confirmedAt", t.down_at AS "downAt",
                t.created_at AS "createdAt", t.updated_at AS "updatedAt",
                t.deleted_at AS "deletedAt"
         FROM claimed c
         JOIN subscriptions s ON s.id = c.subscription_id
         JOIN brands b ON b.id = s.brand_id
         JOIN threats t ON t.id = c.threat_id`,
        [now, new Date(now.getTime() - CLAIM_EXPIRY_MS)]
      );
      const row = rows[0];
      return row === undefined ? null : toDueAlert(row);
    },

    async markSent(id: string, now: Date): Promise<void> {
      await db.query(
        `UPDATE alert_deliveries
         SET status = 'sent', sent_at = $2, updated_at = $2, last_error = NULL
         WHERE id = $1`,
        [id, now]
      );
    },

    async retryLater(id: string, error: string, at: Date, now: Date): Promise<void> {
      await db.query(
        `UPDATE alert_deliveries
         SET status = 'pending', attempts = attempts + 1, last_error = $2,
             next_attempt_at = $3, updated_at = $4
         WHERE id = $1`,
        [id, error, at, now]
      );
    },

    async markFailed(id: string, error: string, now: Date): Promise<void> {
      await db.query(
        `UPDATE alert_deliveries
         SET status = 'failed', attempts = attempts + 1, last_error = $2, updated_at = $3
         WHERE id = $1`,
        [id, error, now]
      );
    },
  };
}
