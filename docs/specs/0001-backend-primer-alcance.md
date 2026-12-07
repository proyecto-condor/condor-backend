# Spec 0001 · `condor-backend` · Primer alcance

> **Estado:** borrador · **Visión general:** [README](../../README.md) · **Arquitectura:** [architecture.md](../architecture.md)

## 1. Objetivo

Detectar sitios de phishing y malware que suplantan marcas de Colombia (y luego Ecuador), confirmarlos con evidencia, entregarlos firmados a las apps y denunciarlos para que caigan.

## 2. Fuera de alcance

Desinformación, cuentas de usuario final, paneles para el público, análisis de archivos ya descargados, países fuera de CO/EC.

## 3. Requisitos por contexto

### 3.1 `brands`

| ID | Requisito |
|---|---|
| BR-1 | Semilla de 20–30 marcas de Colombia desde `config/brands/*.yaml`: bancos, billeteras, servicios públicos, trámites (DIAN, SIMIT, RUNT). |
| BR-2 | Cada marca tiene dominios oficiales; **un dominio oficial nunca se bloquea**, aunque el analizador diga lo contrario. |
| BR-3 | `match` devuelve marca y puntaje para un dominio dado (palabras clave, typosquatting, homoglifos, sufijos). |

### 3.2 `ingestion`

| ID | Requisito |
|---|---|
| IN-1 | Leer Certificate Transparency en tiempo real y crear candidatos para dominios que coinciden con una marca (puntaje ≥ umbral configurable). |
| IN-2 | Procesar una vez al día una lista de dominios recién registrados (NRD). |
| IN-3 | Importar URLs de feeds públicos de malware relevantes para CO/EC. |
| IN-4 | Recibir reportes de la comunidad (`POST /ingestion/community`) con captcha y límite por IP. |
| IN-5 | Deduplicar: un dominio no vuelve a analizarse dentro de la ventana de re-evaluación. |

### 3.3 `analysis`

| ID | Requisito |
|---|---|
| AN-1 | Visitar cada candidato en un navegador aislado (sin red interna, sin credenciales, tiempo máximo por visita) y guardar captura, HTML, redirecciones, formularios, certificado y RDAP. |
| AN-2 | Clasificar en `phishing` · `malware` · `legitimate` · `unsure`, con confianza (0–1) y explicación legible. |
| AN-3 | Confianza alta → candidato a confirmación; media → cola de revisión humana; baja → descartado y re-evaluado después. |
| AN-4 | **Primer alcance: toda confirmación pasa por un humano** (`(review)/decide`). |
| AN-5 | Re-visitar dominios "dormidos" (sin contenido aún) en 24 h, 72 h y 7 días. |

### 3.4 `threats`

| ID | Requisito |
|---|---|
| TH-1 | Estados `suspected → confirmed → down \| false_positive`, solo por transiciones válidas. |
| TH-2 | Cada amenaza guarda fuentes, evidencia, marca, país y fechas (`first_seen`, `confirmed_at`, `down_at`). |
| TH-3 | Apelaciones públicas (`(appeals)/create`). Un falso positivo confirmado sale de las listas en la siguiente publicación y se resuelve en < 24 h. |

### 3.5 `distribution` · contrato con las apps

| ID | Requisito |
|---|---|
| DI-1 | Cada cambio del catálogo genera una versión nueva de la lista, firmada con Ed25519. |
| DI-2 | Formato: dominios normalizados → SHA-256 → primeros 8 bytes (`u64`). Lista ordenada para búsqueda binaria. |
| DI-3 | `POST /distribution/delta` con `{ fromVersion }` → `{ version, added: u64[], removed: u64[], signature }`. Si el delta es muy grande o la versión es desconocida, responde con un snapshot completo. |
| DI-4 | `POST /distribution/signal` con `{ signals: [{ hash, hour }] }`. Sin ID de dispositivo. **La IP no se guarda**; solo se deriva el país y se descarta. |
| DI-5 | Las apps deben poder vivir sin el backend: si no hay respuesta, siguen con la última lista. |

### 3.6 `reporting`

| ID | Requisito |
|---|---|
| RE-1 | Por amenaza confirmada, planear destinos: marca, Google Safe Browsing, Cloudflare (si aplica), registrador y hosting (por RDAP/IP), autoridad (Fiscalía/ColCERT en CO, EcuCERT en EC). |
| RE-2 | Cada reporte lleva evidencia y la URL desactivada en el texto humano. |
| RE-3 | Límite de envíos por destino y por día. Primer alcance: los reportes salen solo de amenazas confirmadas por un humano. |
| RE-4 | `track` re-verifica cada 6 h y marca `down` cuando el sitio deja de responder; así se mide el impacto. |

### 3.7 `subscriptions`

| ID | Requisito |
|---|---|
| SU-1 | Cualquiera se suscribe a una marca por correo o webhook; se verifica antes de enviar nada. |
| SU-2 | Webhooks firmados (HMAC) y con reintentos. |
| SU-3 | Feed público por marca (JSON). |

### 3.8 `open-data`

| ID | Requisito |
|---|---|
| OD-1 | Exporte diario del catálogo (CSV y JSON) al repositorio público `condor-datos`, con el esquema que ese repositorio define. |
| OD-2 | Nunca se publican binarios de malware, solo hashes. |

## 4. Requisitos no funcionales

| Tema | Meta |
|---|---|
| Detección | De dominio registrado a lista publicada: < 24 h (meta del primer alcance). |
| Falsos positivos | < 0,1 % de lo listado. |
| Privacidad | Cero historial de usuarios. Sin IPs en logs ni en base. |
| Seguridad | Llave de firma fuera del servidor de la API. Sandbox aislado. `gitleaks` en CI. |
| Operación | Todo corre con `docker compose`. Respaldo diario de Postgres y evidencia. |

## 5. Criterios de aceptación del primer alcance

1. Un dominio de prueba que imita a una marca, con certificado nuevo, aparece como candidato en < 5 min.
2. El analizador produce evidencia y veredicto; un revisor lo confirma.
3. Una app de prueba recibe el delta firmado y bloquea el dominio.
4. Se genera el reporte a la marca y a Google con evidencia.
5. El exporte del día aparece en `condor-datos`.
6. Una apelación válida retira el dominio de la lista siguiente.

## 6. Hitos

| Hito | Contextos | Entregable |
|---|---|---|
| M1 · Esqueleto | `boot`, `infra/http`, `infra/db`, `config` | API y worker arrancan con nombre; CI con lint, typecheck, test y dependency-cruiser. |
| M2 · Detectar | `brands`, `ingestion` | Candidatos reales desde CT y NRD. |
| M3 · Decidir | `analysis`, `threats` | Veredictos con evidencia y revisión humana. |
| M4 · Proteger | `distribution` | Listas firmadas consumidas por las apps. |
| M5 · Denunciar | `reporting`, `subscriptions`, `open-data` | Primer sitio caído por un reporte de Cóndor. |

## 7. Preguntas abiertas

1. Proveedor del LLM y presupuesto por análisis (¿modelo local en el servidor?).
2. Umbral para automatizar confirmaciones sin humano (después de medir).
3. Desde qué identidad salen los reportes a autoridades y marcas.
4. Fuente NRD gratuita y estable para `.co` y `.ec`.
