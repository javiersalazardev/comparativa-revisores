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
| POST | /reservas | Crea una reserva (`salaId`, `titulo`, `inicio`, `fin`) |
| GET | /reservas/:id | Una reserva propia (o cualquiera, si eres admin) |
| POST | /reservas/:id/sala | Mueve una reserva propia a otra sala (`salaId`), en el mismo horario |
| DELETE | /reservas/:id | Cancela una reserva |

Todas las rutas requieren `Authorization: Bearer <token>`.
