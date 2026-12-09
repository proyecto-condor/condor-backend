import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, stringify } from 'yaml';
import { brandSeedSchema } from '../src/app/brands/seed/dto';

function deaccent(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function deriveKeywords(name: string, slug: string): string[] {
  const keywords = new Set<string>();

  const compactSlug = deaccent(slug.toLowerCase()).replace(/[^a-z0-9]/g, '');
  if (compactSlug.length >= 5) keywords.add(compactSlug);

  const compactName = deaccent(name.toLowerCase()).replace(/[^a-z0-9]/g, '');
  if (compactName.length >= 5 && compactName.length <= 40) keywords.add(compactName);

  for (const token of deaccent(`${name} ${slug}`.toLowerCase()).split(/[^a-z0-9]+/)) {
    if (token.length >= 5) keywords.add(token);
  }

  return [...keywords];
}

async function main(): Promise<void> {
  const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const sourceDir =
    process.env.CONDOR_DATOS_BRANDS_DIR ?? resolve(repoRoot, '../condor-datos/brands');
  const targetDir = process.env.CONDOR_CONFIG_BRANDS_DIR ?? resolve(repoRoot, 'config/brands');

  const files = (await readdir(sourceDir))
    .filter((file) => file.endsWith('.yaml'))
    .sort((left, right) => left.localeCompare(right));
  await mkdir(targetDir, { recursive: true });

  let written = 0;
  for (const file of files) {
    const raw = parse(await readFile(join(sourceDir, file), 'utf8')) as Record<string, unknown>;

    const slug = String(raw.slug ?? '');
    const name = String(raw.name ?? '');
    const config = {
      slug,
      name,
      sector: String(raw.sector ?? ''),
      countries: Array.isArray(raw.countries) ? raw.countries : [],
      official_domains: Array.isArray(raw.official_domains) ? raw.official_domains : [],
      official_domains_sources: Array.isArray(raw.official_domains_sources)
        ? raw.official_domains_sources
        : [],
      security_contact: raw.security_contact ?? null,
      keywords: deriveKeywords(name, slug),
      notes: raw.notes ?? null,
    };

    brandSeedSchema.parse(config);
    await writeFile(join(targetDir, `${slug}.yaml`), stringify(config, { lineWidth: 0 }), 'utf8');
    written += 1;
  }

  console.log(`Synced ${written} brands from ${sourceDir} to ${targetDir}`);
}

await main();
