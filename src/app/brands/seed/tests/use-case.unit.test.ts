import { describe, expect, it } from 'vitest';
import type { BrandSeedInput } from '@/domain/brands/seed-input';
import { DomainError } from '@/domain/errors';
import { seedBrands } from '../use-case';

const fixedNow = new Date('2026-12-09T12:00:00.000Z');

function setup(raw: unknown[]) {
  const calls: { brands: readonly BrandSeedInput[]; now: Date }[] = [];
  const deps = {
    source: { readAll: async () => raw },
    store: {
      seedUpsert: async (brands: readonly BrandSeedInput[], now: Date) => {
        calls.push({ brands, now });
      },
    },
    now: () => fixedNow,
  };
  return { deps, calls };
}

function brand(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    slug: 'bancolombia',
    name: 'Bancolombia',
    sector: 'bank',
    countries: ['CO'],
    official_domains: ['WWW.Bancolombia.com'],
    official_domains_sources: ['https://www.bancolombia.com/seguridad'],
    security_contact: null,
    keywords: ['bancolombia'],
    notes: null,
    ...overrides,
  };
}

describe('seedBrands', () => {
  it('normalizes official domains and passes the clock to the store', async () => {
    const { deps, calls } = setup([brand()]);

    const result = await seedBrands(deps);

    expect(result).toEqual({ brands: 1, domains: 1 });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.now).toBe(fixedNow);
    expect(calls[0]?.brands[0]?.domains).toEqual([
      { domain: 'bancolombia.com', sourceUrl: 'https://www.bancolombia.com/seguridad' },
    ]);
  });

  it('seeds brands without official domains', async () => {
    const { deps } = setup([
      brand({ slug: 'emcali', name: 'Emcali', sector: 'utility', official_domains: [], official_domains_sources: [] }),
    ]);

    const result = await seedBrands(deps);

    expect(result).toEqual({ brands: 1, domains: 0 });
  });

  it('rejects official domains without a public source', async () => {
    const { deps } = setup([brand({ official_domains_sources: [] })]);

    await expect(seedBrands(deps)).rejects.toMatchObject({ kind: 'invalid' });
  });

  it('rejects the same official domain claimed by two brands', async () => {
    const { deps } = setup([
      brand(),
      brand({ slug: 'nequi', name: 'Nequi', official_domains: ['bancolombia.com'] }),
    ]);

    await expect(seedBrands(deps)).rejects.toMatchObject({ kind: 'conflict' });
  });

  it('rejects an invalid domain', async () => {
    const { deps } = setup([brand({ official_domains: ['not a domain'] })]);

    await expect(seedBrands(deps)).rejects.toBeInstanceOf(DomainError);
  });

  it('rejects a malformed brand config', async () => {
    const { deps } = setup([brand({ sector: 'crypto' })]);

    await expect(seedBrands(deps)).rejects.toMatchObject({ kind: 'invalid' });
  });

  it('deduplicates repeated domains inside a brand', async () => {
    const { deps, calls } = setup([
      brand({ official_domains: ['bancolombia.com', 'www.bancolombia.com'] }),
    ]);

    const result = await seedBrands(deps);

    expect(result).toEqual({ brands: 1, domains: 1 });
    expect(calls[0]?.brands[0]?.domains).toHaveLength(1);
  });
});
