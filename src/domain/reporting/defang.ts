import { reactivateDefanged } from '../brands/normalize-domain';

export function defang(value: string): string {
  return reactivateDefanged(value)
    .replace(/^https:/i, 'hxxps:')
    .replace(/^http:/i, 'hxxp:')
    .replace(/\./g, '[.]');
}
