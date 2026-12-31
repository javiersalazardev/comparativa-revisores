import { expect, test } from 'bun:test'
import { montar, reserva } from './ayuda'

test('crea una reserva por semana', async () => {
  const { pedir } = montar()
  const respuesta = await pedir('POST', '/reservas/recurrentes', 'ana', { ...reserva('10:00', '11:00'), semanas: 3 })
  expect(respuesta.status).toBe(201)
  const { reservas } = (await respuesta.json()) as { reservas: { inicio: string }[] }
  expect(reservas.map((r) => r.inicio.slice(0, 10))).toEqual(['2030-01-15', '2030-01-22', '2030-01-29'])
})

test('informa del choque con una reserva existente', async () => {
  const { pedir } = montar()
  await pedir('POST', '/reservas', 'beto', reserva('10:00', '11:00'))
  const respuesta = await pedir('POST', '/reservas/recurrentes', 'ana', { ...reserva('10:30', '11:30'), semanas: 2 })
  expect(respuesta.status).toBe(409)
})
