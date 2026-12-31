import { expect, test } from 'bun:test'
import { montar, reserva } from './ayuda'

const ids = async (respuesta: Response) => ((await respuesta.json()) as { reservas: { id: string }[] }).reservas.map((r) => r.id)

test('desde una fecha, solo las reservas que terminan después', async () => {
  const { pedir } = montar()
  await pedir('POST', '/reservas', 'ana', reserva('08:00', '09:00'))
  await pedir('POST', '/reservas', 'ana', reserva('10:00', '12:00'))
  await pedir('POST', '/reservas', 'ana', reserva('13:00', '14:00'))
  expect(await ids(await pedir('GET', '/salas/roble/reservas?desde=2030-01-15T11:00:00.000Z'))).toEqual(['r2', 'r3'])
  expect(await ids(await pedir('GET', '/salas/roble/reservas?desde=2030-01-15T09:00:00.000Z'))).toEqual(['r2', 'r3'])
})

test('sin el parámetro, todas', async () => {
  const { pedir } = montar()
  await pedir('POST', '/reservas', 'ana', reserva('08:00', '09:00'))
  expect(await ids(await pedir('GET', '/salas/roble/reservas'))).toEqual(['r1'])
})
