-- migrate:up

CREATE TABLE candidates (
  id text PRIMARY KEY,
  domain text NOT NULL CHECK (char_length(domain) <= 253),
  url text CHECK (char_length(url) <= 2048),
  first_seen_hour timestamptz NOT NULL,
  last_seen_hour timestamptz NOT NULL,
  sms_reports_count integer NOT NULL DEFAULT 0,
  browsing_reports_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  deleted_at timestamptz
);

CREATE UNIQUE INDEX candidates_domain_url_uidx ON candidates (domain, (COALESCE(url, '')));
CREATE INDEX candidates_created_at_idx ON candidates (created_at);

-- migrate:down

DROP TABLE candidates;
