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
    lure: 'Cuenta bloqueada: hay que validar usuario y clave.',
    targets: ['credentials'],
  },
  {
    folder: 'carrier-topup',
    domain: 'claro-recargas-promo.test',
    brandSlug: 'claro',
    verdict: 'phishing',
    lure: 'Recarga con saldo doble pagando con tarjeta.',
    targets: ['card'],
  },
  {
    folder: 'parcel-fee',
    domain: 'dhl-entregas-co.test',
    brandSlug: 'dhl',
    verdict: 'phishing',
    lure: 'Paquete retenido en aduana: pagar $4.900 para liberarlo.',
    targets: ['card'],
  },
  {
    folder: 'lookalike-legit',
    domain: 'claroscuro-fotografia.test',
    brandSlug: null,
    verdict: 'legitimate',
    lure: 'Estudio de fotografía cuyo nombre contiene «claro»; no suplanta a nadie.',
    targets: [],
  },
];
