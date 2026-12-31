import { expect, test } from 'bun:test'
import { montar, reserva } from './ayuda'

type Lista = { reservas: { id: string; salaId: string; inicio: string }[] }

test('cada persona ve solo sus reservas, de todas las salas y ordenadas por inicio', async () => {
  const { pedir } = montar()
  await pedir('POST', '/reservas', 'ana', reserva('15:00', '16:00', 'cedro'))
  await pedir('POST', '/reservas', 'beto', reserva('10:00', '11:00'))
  await pedir('POST', '/reservas', 'ana', reserva('09:00', '10:00'))
  const respuesta = await pedir('GET', '/reservas', 'ana')
  expect(respuesta.status).toBe(200)
  const { reservas } = (await respuesta.json()) as Lista
  expect(reservas.map((r) => [r.id, r.salaId])).toEqual([['r3', 'roble'], ['r1', 'cedro']])
  expect(reservas[0]!.inicio).toBe('2030-01-15T09:00:00.000Z')
})

test('solo las que aún no terminaron', async () => {
  const { pedir } = montar()
  await pedir('POST', '/reservas', 'ana', { ...reserva('10:00', '11:00'), inicio: '2020-03-02T10:00:00.000Z', fin: '2020-03-02T11:00:00.000Z' })
  await pedir('POST', '/reservas', 'ana', reserva('09:00', '10:00'))
  const { reservas } = (await (await pedir('GET', '/reservas?soloFuturas=true', 'ana')).json()) as Lista
  expect(reservas.map((r) => r.id)).toEqual(['r2'])
})

test('sin reservas, la lista está vacía', async () => {
  expect(await (await montar().pedir('GET', '/reservas', 'beto')).json()).toEqual({ reservas: [] })
})
