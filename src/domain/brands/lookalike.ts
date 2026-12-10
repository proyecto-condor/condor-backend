import { normalizeDomain } from './normalize-domain';

const HOMOGLYPHS: Record<string, readonly string[]> = {
  o: ['0'],
  i: ['1', 'l'],
  l: ['1', 'i'],
  e: ['3'],
  a: ['4'],
  s: ['5'],
  b: ['6'],
  g: ['9'],
  t: ['7'],
  rn: ['m'],
  m: ['rn'],
  cl: ['d'],
};

const SUFFIXES = [
  'pagos',
  'pago',
  'pse',
  'factura',
  'co',
  'online',
  'seguro',
  'servicio',
  'web',
  'app',
  'soporte',
  'actualizacion',
  'login',
];

const TLDS = ['com', 'co', 'net', 'org', 'info', 'online', 'site', 'app', 'xyz', 'top', 'st', 'com.co'];

function mutateLabel(label: string): Set<string> {
  const variants = new Set<string>();

  for (let index = 0; index < label.length; index += 1) {
    const current = label.charAt(index);
    variants.add(label.slice(0, index) + label.slice(index + 1));
    variants.add(label.slice(0, index) + current + label.slice(index));

    if (index + 1 < label.length) {
      const next = label.charAt(index + 1);
      variants.add(label.slice(0, index) + next + current + label.slice(index + 2));
    }
  }

  for (const [from, replacements] of Object.entries(HOMOGLYPHS)) {
    let index = label.indexOf(from);
    while (index !== -1) {
      for (const to of replacements) {
        variants.add(label.slice(0, index) + to + label.slice(index + from.length));
      }
      index = label.indexOf(from, index + 1);
    }
  }

  return variants;
}

export function lookalikeVariants(input: string): string[] {
  const domain = normalizeDomain(input);
  if (!domain) return [];

  const firstDot = domain.indexOf('.');
  const label = firstDot === -1 ? domain : domain.slice(0, firstDot);
  const tld = firstDot === -1 ? 'com' : domain.slice(firstDot + 1);
  const variants = new Set<string>();

  for (const mutated of mutateLabel(label)) {
    variants.add(`${mutated}.${tld}`);
  }

  for (const suffix of SUFFIXES) {
    variants.add(`${label}-${suffix}.${tld}`);
    variants.add(`${suffix}-${label}.${tld}`);
  }

  for (const alternative of TLDS) {
    variants.add(`${label}.${alternative}`);
  }

  variants.delete(domain);
  return [...variants];
}
