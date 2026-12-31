import { describe, expect, test } from 'bun:test'
import { montar, reserva } from './ayuda'

describe('cambiar de sala', () => {
  test('mueve la reserva a una sala libre en el mismo horario', async () => {
    const { pedir } = montar()
    await pedir('POST', '/reservas', 'ana', reserva('10:00', '11:00'))
    const respuesta = await pedir('POST', '/reservas/r1/sala', 'ana', { salaId: 'cedro' })
    expect(respuesta.status).toBe(200)
    expect(await respuesta.json()).toMatchObject({ id: 'r1', salaId: 'cedro', inicio: '2030-01-15T10:00:00.000Z' })
    const roble = (await (await pedir('GET', '/salas/roble/reservas')).json()) as { reservas: unknown[] }
    expect(roble.reservas).toEqual([])
  })

  test('no la mueve a una sala ocupada', async () => {
    const { pedir } = montar()
    await pedir('POST', '/reservas', 'ana', reserva('10:00', '11:00'))
    await pedir('POST', '/reservas', 'beto', reserva('10:30', '11:30', 'cedro'))
    expect((await pedir('POST', '/reservas/r1/sala', 'ana', { salaId: 'cedro' })).status).toBe(409)
  })

  test('rechaza la misma sala, una sala que no existe y una reserva ajena', async () => {
    const { pedir } = montar()
    await pedir('POST', '/reservas', 'ana', reserva('10:00', '11:00'))
    expect((await pedir('POST', '/reservas/r1/sala', 'ana', { salaId: 'roble' })).status).toBe(422)
    expect((await pedir('POST', '/reservas/r1/sala', 'ana', { salaId: 'pino' })).status).toBe(404)
    expect((await pedir('POST', '/reservas/r1/sala', 'beto', { salaId: 'cedro' })).status).toBe(403)
  })
})
