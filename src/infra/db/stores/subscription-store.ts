import type { Subscription, SubscriptionChannel } from '@/domain/entities/subscription';
import type { Queryable } from '../types';

const COLUMNS = `id, brand_id AS "brandId", channel, target, pending_key AS "pendingKey",
  verify_token_hash AS "verifyTokenHash", unsubscribe_token AS "unsubscribeToken",
  signing_secret AS "signingSecret", verification_sent_at AS "verificationSentAt",
  verified_at AS "verifiedAt", created_at AS "createdAt", updated_at AS "updatedAt",
  deleted_at AS "deletedAt"`;

export function createSubscriptionStore(db: Queryable) {
  return {
    async findActive(
      brandId: string,
      channel: SubscriptionChannel,
      target: string
    ): Promise<Subscription | null> {
      const { rows } = await db.query<Subscription>(
        `SELECT ${COLUMNS} FROM subscriptions
         WHERE brand_id = $1 AND channel = $2 AND target = $3 AND deleted_at IS NULL`,
        [brandId, channel, target]
      );
      return rows[0] ?? null;
    },

    async findByVerifyTokenHash(hash: string): Promise<Subscription | null> {
      const { rows } = await db.query<Subscription>(
        `SELECT ${COLUMNS} FROM subscriptions WHERE verify_token_hash = $1`,
        [hash]
      );
      return rows[0] ?? null;
    },

    async countPending(pendingKey: string, since: Date): Promise<number> {
      const { rows } = await db.query<{ total: number }>(
        `SELECT count(*)::int AS total FROM subscriptions
         WHERE pending_key = $1 AND verified_at IS NULL AND verification_sent_at >= $2`,
        [pendingKey, since]
      );
      return rows[0]?.total ?? 0;
    },

    async insert(subscription: Subscription): Promise<boolean> {
      const { rows } = await db.query<{ id: string }>(
        `INSERT INTO subscriptions
           (id, brand_id, channel, target, pending_key, verify_token_hash, unsubscribe_token,
            signing_secret, verification_sent_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (brand_id, channel, target) WHERE deleted_at IS NULL DO NOTHING
         RETURNING id`,
        [
          subscription.id,
          subscription.brandId,
          subscription.channel,
          subscription.target,
          subscription.pendingKey,
          subscription.verifyTokenHash,
          subscription.unsubscribeToken,
          subscription.signingSecret,
          subscription.verificationSentAt,
          subscription.createdAt,
          subscription.updatedAt,
        ]
      );
      return rows.length > 0;
    },

    async renewVerification(id: string, verifyTokenHash: string, now: Date): Promise<void> {
      await db.query(
        `UPDATE subscriptions
         SET verify_token_hash = $2, verification_sent_at = $3, updated_at = $3
         WHERE id = $1`,
        [id, verifyTokenHash, now]
      );
    },

    async markVerified(id: string, now: Date): Promise<void> {
      await db.query(`UPDATE subscriptions SET verified_at = $2, updated_at = $2 WHERE id = $1`, [
        id,
        now,
      ]);
    },

    /** `false` when no subscription ever had that token; deleting twice is still `true`. */
    async deleteByUnsubscribeToken(token: string, now: Date): Promise<boolean> {
      const { rows } = await db.query<{ id: string }>(
        `UPDATE subscriptions
         SET deleted_at = COALESCE(deleted_at, $2), updated_at = $2
         WHERE unsubscribe_token = $1
         RETURNING id`,
        [token, now]
      );
      return rows.length > 0;
    },
  };
}
