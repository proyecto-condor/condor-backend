-- migrate:up

CREATE TABLE subscriptions (
  id text PRIMARY KEY,
  brand_id text NOT NULL REFERENCES brands (id) ON DELETE RESTRICT,
  channel text NOT NULL CHECK (channel IN ('email', 'webhook')),
  target text NOT NULL,
  pending_key text NOT NULL,
  verify_token_hash text NOT NULL,
  unsubscribe_token text NOT NULL,
  signing_secret text NOT NULL,
  verification_sent_at timestamptz NOT NULL,
  verified_at timestamptz,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  deleted_at timestamptz
);

CREATE UNIQUE INDEX subscriptions_active_uidx
  ON subscriptions (brand_id, channel, target) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX subscriptions_verify_token_uidx ON subscriptions (verify_token_hash);
CREATE UNIQUE INDEX subscriptions_unsubscribe_token_uidx ON subscriptions (unsubscribe_token);
CREATE INDEX subscriptions_pending_key_idx ON subscriptions (pending_key);

-- migrate:down

DROP TABLE subscriptions;
