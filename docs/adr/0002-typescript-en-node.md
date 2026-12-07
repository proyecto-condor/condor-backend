# 0002 · Backend en TypeScript sobre Node.js

- **Estado:** Propuesta
- **Fecha:** 2026-12-07

## Contexto

La reunión fijó Rust para los clientes y arquitectura hexagonal para el backend, pero no el lenguaje del backend. Casi todo el equipo ya trabaja a diario en TypeScript con esta misma arquitectura. El analizador necesita controlar un navegador headless, y el ecosistema más maduro para eso es Playwright.

## Decisión

TypeScript estricto sobre Node.js 22, ESM, `pnpm`, Zod para validar en el borde, Vitest para pruebas, oxlint + dependency-cruiser.

## Alternativas descartadas

- **Rust**: un solo lenguaje en todo Cóndor, pero frenaría al equipo en el backend, donde el cuello de botella no es la CPU sino la red y el LLM.
- **Python**: buen ecosistema de datos, pero el equipo tiene menos práctica con la arquitectura acordada en ese lenguaje.

## Consecuencias

- Arranque rápido: el equipo ya domina el stack.
- El formato de listas (hash `u64`, firma Ed25519) debe estar documentado y probado en ambos lados, porque el cliente es Rust.
