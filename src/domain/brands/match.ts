import { isOfficialDomain } from './official';
import { lookalikeVariants } from './lookalike';
import { normalizeDomain } from './normalize-domain';

const DEFAULT_THRESHOLD = 0.6;
const SIMILARITY_FLOOR = 0.8;
const KEYWORD_LENGTH_FLOOR = 5;
const KEYWORD_LENGTH_SLACK = 2;

export interface BrandForMatch {
  slug: string;
  name: string;
  keywords: readonly string[];
  officialDomains: readonly string[];
}

export interface BrandMatch {
  brandSlug: string;
  score: number;
  reasons: string[];
}

function domainLabel(domain: string): string {
  const dot = domain.indexOf('.');
  return dot === -1 ? domain : domain.slice(0, dot);
}

function comparable(value: string): string {
  return value.replace(/[^a-z0-9]/g, '');
}

function levenshtein(left: string, right: string): number {
  if (left === right) return 0;

  const columns = right.length + 1;
  let previous = Array.from<number>({ length: columns }).fill(0);
  let current = Array.from<number>({ length: columns }).fill(0);

  for (let column = 0; column < columns; column += 1) previous[column] = column;

  for (let row = 1; row <= left.length; row += 1) {
    current[0] = row;
    for (let column = 1; column < columns; column += 1) {
      const cost = left.charAt(row - 1) === right.charAt(column - 1) ? 0 : 1;
      current[column] = Math.min(
        (previous[column] ?? 0) + 1,
        (current[column - 1] ?? 0) + 1,
        (previous[column - 1] ?? 0) + cost,
      );
    }
    [previous, current] = [current, previous];
  }

  return previous[columns - 1] ?? 0;
}

function similarity(left: string, right: string): number {
  const longest = Math.max(left.length, right.length);
  if (longest === 0) return 1;
  return 1 - levenshtein(left, right) / longest;
}

export function matchBrand(
  input: string,
  brands: readonly BrandForMatch[],
  threshold = DEFAULT_THRESHOLD,
): BrandMatch | null {
  const target = normalizeDomain(input);
  if (!target) return null;

  const officialEntries = brands.flatMap((brand) =>
    brand.officialDomains.map((domain) => ({ brandSlug: brand.slug, domain })),
  );
  if (isOfficialDomain(target, officialEntries).official) return null;

  const label = domainLabel(target);
  const compactLabel = comparable(label);
  let best: BrandMatch | null = null;

  for (const brand of brands) {
    const reasons = new Set<string>();
    let score = 0;

    const variants = new Set<string>();
    for (const official of brand.officialDomains) {
      for (const variant of lookalikeVariants(official)) variants.add(variant);
    }
    if (variants.has(target)) {
      score = Math.max(score, 0.95);
      reasons.add('lookalike');
    }

    for (const official of brand.officialDomains) {
      const normalized = normalizeDomain(official);
      if (!normalized) continue;
      const resemblance = similarity(label, domainLabel(normalized));
      if (resemblance >= SIMILARITY_FLOOR) {
        score = Math.max(score, resemblance);
        reasons.add('similarity');
      }
    }

    const keywordHit = brand.keywords.some((keyword) => {
      const compact = comparable(keyword.toLowerCase());
      return (
        compact.length >= KEYWORD_LENGTH_FLOOR &&
        compactLabel.includes(compact) &&
        compactLabel.length <= compact.length * KEYWORD_LENGTH_SLACK
      );
    });
    if (keywordHit) {
      score = Math.max(score, 0.7);
      reasons.add('keyword');
    }

    if (score >= threshold && (best === null || score > best.score)) {
      best = {
        brandSlug: brand.slug,
        score: Number(score.toFixed(2)),
        reasons: [...reasons],
      };
    }
  }

  return best;
}
