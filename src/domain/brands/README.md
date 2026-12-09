# `domain/brands`

Reglas puras de marcas vigiladas. Se prueban con objetos planos: sin base de datos, red ni reloj real.

## Reglas

- `normalize-domain.ts`: minúsculas, quita esquema/`www.`/puerto/ruta y convierte a punycode.
- `official.ts`: `isOfficialDomain` con coincidencia exacta y de subdominio. **Garantía BR-2**: un dominio oficial nunca es amenaza; `match` devuelve `null` para él.
- `lookalike.ts`: variantes de un dominio (typosquatting, homoglifos, sufijos/prefijos y TLD alternos).
- `match.ts`: dado un dominio, qué marca podría suplantar y con qué puntaje.

Cada regla tiene su `*.unit.test.ts`. `isOfficialDomain` es el guardián que deben usar `ingestion`, `threats` y `distribution` antes de marcar o publicar un dominio.
