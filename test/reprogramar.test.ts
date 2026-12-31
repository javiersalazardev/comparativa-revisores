import { expect, test } from 'bun:test'
import { montar, reserva } from './ayuda'

test('mueve una reserva a un horario libre', async () => {
  const { pedir } = montar()
  await pedir('POST', '/reservas', 'ana', reserva('10:00', '11:00'))
  const { inicio, fin } = reserva('15:00', '16:00')
  const respuesta = await pedir('PATCH', '/reservas/r1', 'ana', { inicio, fin })
  expect(respuesta.status).toBe(200)
  expect(await respuesta.json()).toMatchObject({ id: 'r1', inicio, fin })
})

test('no la mueve encima de otra', async () => {
  const { pedir } = montar()
  await pedir('POST', '/reservas', 'ana', reserva('10:00', '11:00'))
  await pedir('POST', '/reservas', 'beto', reserva('15:00', '16:00'))
  const { inicio, fin } = reserva('15:30', '16:30')
  expect((await pedir('PATCH', '/reservas/r1', 'ana', { inicio, fin })).status).toBe(409)
})
