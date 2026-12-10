-- migrate:up

CREATE TABLE brands (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  sector text NOT NULL,
  countries text[] NOT NULL DEFAULT '{}',
  keywords text[] NOT NULL DEFAULT '{}',
  security_contact jsonb,
  notes text,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  deleted_at timestamptz
);

CREATE TABLE brand_domains (
  id text PRIMARY KEY,
  brand_id text NOT NULL REFERENCES brands (id) ON DELETE RESTRICT,
  domain text NOT NULL,
  source_url text NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL
);

CREATE UNIQUE INDEX brand_domains_domain_uidx ON brand_domains (domain);
CREATE INDEX brand_domains_brand_id_idx ON brand_domains (brand_id);

-- migrate:down

DROP TABLE brand_domains;
DROP TABLE brands;
