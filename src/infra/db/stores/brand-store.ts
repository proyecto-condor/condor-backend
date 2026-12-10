import { ulid } from 'ulid';
import type {
  Brand,
  BrandDomain,
  BrandSector,
  Country,
  SecurityContact,
} from '@/domain/entities/brand';
import type { BrandSeedInput } from '@/domain/brands/seed-input';
import type { Queryable } from '../types';

interface BrandRow {
  id: string;
  slug: string;
  name: string;
  sector: string;
  countries: string[];
  keywords: string[];
  security_contact: SecurityContact | null;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

interface JoinedRow extends BrandRow {
  brand_domain_id: string;
  domain: string;
  source_url: string;
  bd_created_at: Date;
  bd_updated_at: Date;
}

export interface BrandStore {
  seedUpsert(brands: readonly BrandSeedInput[], now: Date): Promise<void>;
  findBySlug(slug: string): Promise<Brand | null>;
  findByDomain(domain: string): Promise<{ brand: Brand; brandDomain: BrandDomain } | null>;
  listAll(): Promise<Brand[]>;
  officialDomains(): Promise<{ brandSlug: string; domain: string }[]>;
}

function toBrand(row: BrandRow): Brand {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    sector: row.sector as BrandSector,
    countries: row.countries as Country[],
    keywords: row.keywords,
    securityContact: row.security_contact,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}

function toBrandDomain(row: JoinedRow): BrandDomain {
  return {
    id: row.brand_domain_id,
    brandId: row.id,
    domain: row.domain,
    sourceUrl: row.source_url,
    createdAt: row.bd_created_at,
    updatedAt: row.bd_updated_at,
  };
}

export function createBrandStore(db: Queryable): BrandStore {
  return {
    async seedUpsert(brands, now) {
      for (const brand of brands) {
        const { rows } = await db.query<{ id: string }>(
          `INSERT INTO brands
             (id, slug, name, sector, countries, keywords, security_contact, notes,
              created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $9)
           ON CONFLICT (slug) DO UPDATE SET
             name = EXCLUDED.name,
             sector = EXCLUDED.sector,
             countries = EXCLUDED.countries,
             keywords = EXCLUDED.keywords,
             security_contact = EXCLUDED.security_contact,
             notes = EXCLUDED.notes,
             updated_at = EXCLUDED.updated_at
           RETURNING id`,
          [
            `brd_${ulid()}`,
            brand.slug,
            brand.name,
            brand.sector,
            brand.countries,
            brand.keywords,
            brand.securityContact === null ? null : JSON.stringify(brand.securityContact),
            brand.notes,
            now,
          ],
        );

        const brandId = rows[0]?.id;
        if (brandId === undefined) continue;

        for (const domain of brand.domains) {
          await db.query(
            `INSERT INTO brand_domains
               (id, brand_id, domain, source_url, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $5)
             ON CONFLICT (domain) DO UPDATE SET
               brand_id = EXCLUDED.brand_id,
               source_url = EXCLUDED.source_url,
               updated_at = EXCLUDED.updated_at`,
            [`bdm_${ulid()}`, brandId, domain.domain, domain.sourceUrl, now],
          );
        }

        await db.query(
          `DELETE FROM brand_domains
           WHERE brand_id = $1 AND NOT (domain = ANY($2::text[]))`,
          [brandId, brand.domains.map((domain) => domain.domain)],
        );
      }
    },

    async findBySlug(slug) {
      const { rows } = await db.query<BrandRow>(
        `SELECT id, slug, name, sector, countries, keywords, security_contact, notes,
                created_at, updated_at, deleted_at
         FROM brands
         WHERE slug = $1 AND deleted_at IS NULL`,
        [slug],
      );
      const row = rows[0];
      return row === undefined ? null : toBrand(row);
    },

    async findByDomain(domain) {
      const { rows } = await db.query<JoinedRow>(
        `SELECT b.id, b.slug, b.name, b.sector, b.countries, b.keywords, b.security_contact,
                b.notes, b.created_at, b.updated_at, b.deleted_at,
                bd.id AS brand_domain_id, bd.domain, bd.source_url,
                bd.created_at AS bd_created_at, bd.updated_at AS bd_updated_at
         FROM brand_domains bd
         JOIN brands b ON b.id = bd.brand_id
         WHERE bd.domain = $1 AND b.deleted_at IS NULL
         LIMIT 1`,
        [domain],
      );
      const row = rows[0];
      return row === undefined ? null : { brand: toBrand(row), brandDomain: toBrandDomain(row) };
    },

    async listAll() {
      const { rows } = await db.query<BrandRow>(
        `SELECT id, slug, name, sector, countries, keywords, security_contact, notes,
                created_at, updated_at, deleted_at
         FROM brands
         WHERE deleted_at IS NULL
         ORDER BY name`,
      );
      return rows.map(toBrand);
    },

    async officialDomains() {
      const { rows } = await db.query<{ slug: string; domain: string }>(
        `SELECT b.slug, bd.domain
         FROM brand_domains bd
         JOIN brands b ON b.id = bd.brand_id
         WHERE b.deleted_at IS NULL
         ORDER BY b.slug, bd.domain`,
      );
      return rows.map((row) => ({ brandSlug: row.slug, domain: row.domain }));
    },
  };
}
