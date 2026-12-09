import type { Threat } from '../entities/threat';
import { defang } from './defang';

export function renderReportText(threat: Threat): string {
  const lines = [
    'Reporte de amenaza confirmada',
    '',
    `Tipo: ${threat.type}`,
    `Sitio: ${defang(threat.indicator)}`,
    `Dominio: ${defang(threat.domain)}`,
    `Marca suplantada: ${threat.brandSlug}`,
    `País: ${threat.country}`,
    `Primera vez visto: ${threat.firstSeen.toISOString().slice(0, 10)}`,
  ];

  if (threat.confirmedAt !== null) {
    lines.push(`Confirmado: ${threat.confirmedAt.toISOString().slice(0, 10)}`);
  }

  lines.push('', 'Reportado por Proyecto Cóndor.');
  return lines.join('\n');
}
