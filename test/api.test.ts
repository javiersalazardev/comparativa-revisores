import { describe, expect, test } from 'bun:test'
import { arrancar } from '../src/servidor'
import { montar, reserva } from './ayuda'

describe('API de reservas', () => {
  test('lista las salas', async () => {
    const respuesta = await montar().pedir('GET', '/salas')
    expect(respuesta.status).toBe(200)
    expect(((await respuesta.json()) as { salas: unknown[] }).salas).toHaveLength(2)
  })

  test('crea una reserva y la devuelve con su costo', async () => {
    const respuesta = await montar().pedir('POST', '/reservas', 'ana', reserva('10:00', '11:30'))
    expect(respuesta.status).toBe(201)
    expect(await respuesta.json()).toMatchObject({ id: 'r1', usuarioId: 'u1', costo: 200 })
  })

  test('rechaza un horario ocupado y admite el contiguo', async () => {
    const { pedir } = montar()
    await pedir('POST', '/reservas', 'ana', reserva('10:00', '11:00'))
    expect((await pedir('POST', '/reservas', 'beto', reserva('10:30', '12:00'))).status).toBe(409)
    expect((await pedir('POST', '/reservas', 'beto', reserva('11:00', '12:00'))).status).toBe(201)
  })

  test('dos peticiones simultáneas no ocupan la misma sala', async () => {
    const { pedir } = montar()
    const respuestas = await Promise.all([
      pedir('POST', '/reservas', 'ana', reserva('10:00', '11:00')),
      pedir('POST', '/reservas', 'beto', reserva('10:00', '11:00')),
    ])
    expect(respuestas.map((r) => r.status).sort()).toEqual([201, 409])
  })

  test('lista las reservas de una sala ordenadas por inicio', async () => {
    const { pedir } = montar()
    await pedir('POST', '/reservas', 'ana', reserva('12:00', '13:00'))
    await pedir('POST', '/reservas', 'ana', reserva('09:00', '10:00'))
    const cuerpo = (await (await pedir('GET', '/salas/roble/reservas')).json()) as { reservas: { id: string }[] }
    expect(cuerpo.reservas.map((r) => r.id)).toEqual(['r2', 'r1'])
  })

  test('solo el dueño o un admin ven y cancelan una reserva', async () => {
    const { pedir } = montar()
    await pedir('POST', '/reservas', 'ana', reserva('10:00', '11:00'))
    expect((await pedir('GET', '/reservas/r1', 'beto')).status).toBe(403)
    expect((await pedir('DELETE', '/reservas/r1', 'beto')).status).toBe(403)
    expect((await pedir('GET', '/reservas/r1', 'admin')).status).toBe(200)
    expect((await pedir('DELETE', '/reservas/r1', 'ana')).status).toBe(204)
    expect((await pedir('GET', '/reservas/r1', 'ana')).status).toBe(404)
  })

  test('valida la entrada', async () => {
    const { pedir } = montar()
    expect((await pedir('POST', '/reservas', 'ana', reserva('11:00', '10:00'))).status).toBe(400)
    expect((await pedir('POST', '/reservas', 'ana', { salaId: 'roble' })).status).toBe(400)
    expect((await pedir('POST', '/reservas', 'ana', reserva('10:00', '11:00', 'pino'))).status).toBe(404)
    expect((await pedir('GET', '/salas', 'nadie')).status).toBe(401)
    expect((await pedir('GET', '/otra')).status).toBe(404)
  })

  test('arranca con los tokens del entorno', async () => {
    const servidor = arrancar({ PORT: '0', RESERVAS_TOKENS: '{"t":{"id":"u9","nombre":"Zoe","rol":"miembro"}}' })
    try {
      const respuesta = await fetch(new URL('/salas', servidor.url), { headers: { authorization: 'Bearer t' } })
      expect(respuesta.status).toBe(200)
    } finally {
      await servidor.stop(true)
    }
  })
})
