-- migrate:up

CREATE TABLE alert_deliveries (
  id text PRIMARY KEY,
  subscription_id text NOT NULL REFERENCES subscriptions (id) ON DELETE RESTRICT,
  threat_id text NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'sending', 'sent', 'failed')),
  attempts integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL,
  last_error text,
  sent_at timestamptz,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  deleted_at timestamptz
);

CREATE UNIQUE INDEX alert_deliveries_subscription_threat_uidx
  ON alert_deliveries (subscription_id, threat_id);
CREATE INDEX alert_deliveries_due_idx
  ON alert_deliveries (next_attempt_at) WHERE status IN ('pending', 'sending');

-- migrate:down

DROP TABLE alert_deliveries;
