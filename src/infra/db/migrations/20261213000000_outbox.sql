-- migrate:up

CREATE TABLE outbox (
  id text PRIMARY KEY,
  type text NOT NULL,
  payload jsonb NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL,
  dispatched_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  deleted_at timestamptz
);

CREATE INDEX outbox_due_idx ON outbox (next_attempt_at) WHERE dispatched_at IS NULL;

-- migrate:down

DROP TABLE outbox;
