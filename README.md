# reservas-api

API HTTP para reservar salas de reunión. Los datos viven en memoria.

```
RESERVAS_TOKENS='{"secreto-de-ana":{"id":"u1","nombre":"Ana","rol":"miembro"}}' bun start
bun test
```

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | /salas | Salas disponibles |
| GET | /salas/:id/reservas | Reservas de una sala, ordenadas por inicio |
| GET | /reservas | Mis reservas, de todas las salas, ordenadas por inicio; `?soloFuturas=true` deja solo las que no terminaron |
| POST | /reservas | Crea una reserva (`salaId`, `titulo`, `inicio`, `fin`) |
| GET | /reservas/:id | Una reserva propia (o cualquiera, si eres admin) |
| DELETE | /reservas/:id | Cancela una reserva |

Todas las rutas requieren `Authorization: Bearer <token>`.
