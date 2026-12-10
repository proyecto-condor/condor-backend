import { describe, expect, it } from 'vitest';
import { lookalikeVariants } from './lookalike';

describe('lookalikeVariants', () => {
  const variants = lookalikeVariants('bancolombia.com');

  it('includes typosquatting by deletion, duplication and transposition', () => {
    expect(variants).toContain('bancolomba.com');
    expect(variants).toContain('bancolombiia.com');
    expect(variants).toContain('bancolobmia.com');
  });

  it('includes homoglyphs', () => {
    expect(variants).toContain('banc0lombia.com');
    expect(variants).toContain('bancol0mbia.com');
  });

  it('includes suffixes and prefixes', () => {
    expect(variants).toContain('bancolombia-pagos.com');
    expect(variants).toContain('bancolombia-pse.com');
    expect(variants).toContain('bancolombia-co.com');
    expect(variants).toContain('pagos-bancolombia.com');
  });

  it('includes alternative TLDs', () => {
    expect(variants).toContain('bancolombia.co');
    expect(variants).toContain('bancolombia.st');
  });

  it('does not include the original domain and deduplicates', () => {
    expect(variants).not.toContain('bancolombia.com');
    expect(new Set(variants).size).toBe(variants.length);
  });

  it('returns nothing for invalid input', () => {
    expect(lookalikeVariants('not a domain')).toEqual([]);
  });
});
