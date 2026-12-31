import { describe, expect, test } from 'bun:test'
import { montar, reserva } from './ayuda'

// Roble fits 4 people and Cedro fits 10 (see SALAS in src/servidor.ts).
describe('attendees', () => {
  test('a small group fits', async () => {
    const respuesta = await montar().pedir('POST', '/reservas', 'ana', { ...reserva('10:00', '11:00'), asistentes: 3 })
    expect(respuesta.status).toBe(201)
    expect(await respuesta.json()).toMatchObject({ asistentes: 3 })
  })

  test('a group larger than the room is rejected', async () => {
    const respuesta = await montar().pedir('POST', '/reservas', 'ana', { ...reserva('10:00', '11:00'), asistentes: 10 })
    expect(respuesta.status).toBe(409)
    expect(await respuesta.json()).toMatchObject({ error: { codigo: 'capacidad_superada' } })
  })

  test('without the field nothing changes', async () => {
    expect((await montar().pedir('POST', '/reservas', 'ana', reserva('10:00', '11:00'))).status).toBe(201)
  })
})
