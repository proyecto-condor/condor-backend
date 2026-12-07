# `src/boot`

Un archivo por proceso. Carga la configuración, arma dependencias y arranca. Es el único lugar con `await` de nivel superior.

| Archivo | `process.title` | Qué arranca |
|---|---|---|
| `api.ts` | `condor-api` | API HTTP (pública, staff y apps). |
| `worker.ts` | `condor-worker` | Despacha el outbox y ejecuta los jobs de los contextos. |
| `scheduler.ts` | `condor-scheduler` | Dispara los jobs periódicos (NRD, re-evaluación, seguimiento, exporte diario). |
| `ct-stream.ts` | `condor-ct-stream` | Conexión permanente al stream de Certificate Transparency. |
