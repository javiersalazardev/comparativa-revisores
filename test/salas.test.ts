import { expect, test } from 'bun:test'
import { montar } from './ayuda'

test('devuelve una sala', async () => {
  const respuesta = await montar().pedir('GET', '/salas/cedro')
  expect(respuesta.status).toBe(200)
  expect(await respuesta.json()).toEqual({ id: 'cedro', nombre: 'Cedro', capacidad: 10, precioHora: 250 })
})

test('responde 404 si la sala no existe', async () => {
  expect((await montar().pedir('GET', '/salas/pino')).status).toBe(404)
})
