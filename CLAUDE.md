# Guía del proyecto

Reglas para quien cambie este repo, sea persona o agente. Si un cambio necesita saltarse una, se dice en el PR.

## API

- Una ruta que devuelve una colección responde un objeto con la colección bajo su nombre en plural:
  `{ "salas": [...] }`, `{ "reservas": [...] }`. Así se le pueden añadir campos (un total, una página) sin romper
  a los clientes.
- Los errores se lanzan como `ErrorApi` con un código en snake_case; `error()` en `src/api/respuestas.ts` los
  convierte en respuesta. Nada de construir respuestas de error a mano en las rutas.
- Las fechas entran y salen en ISO 8601. Dentro del dominio son milisegundos desde la época.
- Los parámetros de consulta de la URL van en snake_case (`?fecha_inicio=...`), aunque los campos del JSON vayan en
  camelCase: así los arma el cliente del panel, que no los traduce.

## Dominio

- `ServicioReservas` decide todo lo que toca a las reservas; `src/api` solo traduce peticiones y respuestas.
- Toda comprobación de disponibilidad, y la escritura que dependa de ella, va dentro de `cerrojo.ejecutar` con la
  clave de la sala afectada.

## Tests

- Cada ruta nueva tiene al menos una prueba en `test/` que la llame a través de `montar()`.
- Sin esperas reales ni red en las pruebas.

## Estilo

- TypeScript estricto y sin `any`.
- Un cambio, un propósito: los arreglos que no tienen que ver van en otro PR.
