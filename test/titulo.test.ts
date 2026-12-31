import { expect, test } from 'bun:test'
import { montar, reserva } from './ayuda'

test('un emoji cuenta como un carácter', async () => {
  const respuesta = await montar().pedir('POST', '/reservas', 'ana', { ...reserva('10:00', '11:00'), titulo: '😀'.repeat(120) })
  expect(respuesta.status).toBe(201)
})

test.each([[120, 201], [121, 400]])('un título de %i caracteres responde %i', async (largo, estado) => {
  const respuesta = await montar().pedir('POST', '/reservas', 'ana', { ...reserva('10:00', '11:00'), titulo: 'a'.repeat(largo) })
  expect(respuesta.status).toBe(estado)
})
