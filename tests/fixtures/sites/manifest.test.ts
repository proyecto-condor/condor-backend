import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { fixtureSites, type TargetedData } from './manifest';

const sitesDir = fileURLToPath(new URL('.', import.meta.url));
const brandsDir = fileURLToPath(new URL('../../../config/brands/', import.meta.url));
const readSite = (folder: string) => readFileSync(`${sitesDir}${folder}/index.html`, 'utf8');

const fieldFor: Record<TargetedData, RegExp> = {
  credentials: /type="password"\s+autocomplete="current-password"/,
  card: /autocomplete="cc-number"/,
};

describe('fixture sites', () => {
  it('has exactly one folder per manifest entry', () => {
    const folders = readdirSync(sitesDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
    expect(folders).toEqual(fixtureSites.map((site) => site.folder).sort());
  });

  describe.each(fixtureSites)('$folder', (site) => {
    const html = readSite(site.folder);

    it('lives on a reserved .test domain', () => {
      expect(site.domain).toMatch(/^[a-z0-9-]+(\.[a-z0-9-]+)*\.test$/);
    });

    it('cannot run code or reach the network', () => {
      expect(html).not.toMatch(/<script/i);
      expect(html).not.toMatch(/https?:\/\//i);
      expect(html).not.toMatch(/(src|href|action)="\/\//i);
      expect(html.match(/<form\b[^>]*>/g)?.every((form) => form.includes('action="#"'))).toBe(true);
    });

    it('asks for exactly the data it declares', () => {
      for (const data of ['credentials', 'card'] as const) {
        expect(fieldFor[data].test(html)).toBe(site.targets.includes(data));
      }
    });

    it('names a brand only when it is phishing', () => {
      expect(site.brandSlug === null).toBe(site.verdict === 'legitimate');
    });
  });

  it('impersonates only brands from the seed', () => {
    for (const site of fixtureSites) {
      if (site.brandSlug !== null) {
        expect(existsSync(`${brandsDir}${site.brandSlug}.yaml`), site.brandSlug).toBe(true);
      }
    }
  });
});
