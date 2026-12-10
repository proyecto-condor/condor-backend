-- migrate:up

CREATE TABLE reports (
  id text PRIMARY KEY,
  threat_id text NOT NULL,
  destination_kind text NOT NULL,
  destination text,
  status text NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  last_error text,
  sent_at timestamptz,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  deleted_at timestamptz
);

CREATE UNIQUE INDEX reports_threat_kind_destination_uidx
  ON reports (threat_id, destination_kind, COALESCE(destination, ''));
CREATE INDEX reports_queued_idx ON reports (created_at) WHERE status = 'queued';
CREATE INDEX reports_threat_id_idx ON reports (threat_id);

-- migrate:down

DROP TABLE reports;
