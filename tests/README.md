# `tests`

Las pruebas unitarias y e2e de cada caso viven en su folder (`app/<context>/<case>/tests/`). Aquí va solo lo que cruza contextos:

| Carpeta | Qué va |
|---|---|
| [`flows/`](flows/) | Flujos completos: candidato → amenaza confirmada → lista firmada → denuncia. |
| [`fixtures/`](fixtures/) | Sitios de phishing **simulados** (HTML estático) y respuestas grabadas de proveedores. Solo dominios reservados (`*.test`, `example.com`). Nunca malware real: solo hashes. |
