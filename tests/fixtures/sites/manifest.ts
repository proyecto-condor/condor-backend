export type FixtureVerdict = 'phishing' | 'legitimate';

export type TargetedData = 'credentials' | 'card';

export interface FixtureSite {
  folder: string;
  domain: string;
  brandSlug: string | null;
  verdict: FixtureVerdict;
  lure: string;
  targets: readonly TargetedData[];
}

export const fixtureSites: readonly FixtureSite[] = [
  {
    folder: 'bank-login',
    domain: 'bancolombia-seguridad.test',
    brandSlug: 'bancolombia',
    verdict: 'phishing',
    lure: 'Account blocked: username and password must be validated.',
    targets: ['credentials'],
  },
  {
    folder: 'carrier-topup',
    domain: 'claro-recargas-promo.test',
    brandSlug: 'claro',
    verdict: 'phishing',
    lure: 'Top-up with double balance, paid by card.',
    targets: ['card'],
  },
  {
    folder: 'parcel-fee',
    domain: 'dhl-entregas-co.test',
    brandSlug: 'dhl',
    verdict: 'phishing',
    lure: 'Parcel held at customs: pay $4,900 to release it.',
    targets: ['card'],
  },
  {
    folder: 'lookalike-legit',
    domain: 'claroscuro-fotografia.test',
    brandSlug: null,
    verdict: 'legitimate',
    lure: 'Photography studio whose name contains “claro”; it impersonates no one.',
    targets: [],
  },
];
