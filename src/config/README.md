# `src/config`

`getConfig()`: lee el entorno una vez, lo valida con Zod y devuelve un objeto tipado. Si falta algo obligatorio, el proceso no arranca.

Los secretos (llave de firma, credenciales de proveedores) llegan del entorno del servidor. Nunca en código, docs, pruebas ni logs. `.env.example` solo trae nombres, nunca valores.
