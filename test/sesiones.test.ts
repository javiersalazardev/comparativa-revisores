import { expect, test } from 'bun:test'
import { Sesiones } from '../src/auth/sesiones'
import { ANA, montar } from './ayuda'

test('el token temporal sirve para llamar a la API', async () => {
  const { pedir } = montar()
  const respuesta = await pedir('POST', '/sesiones')
  expect(respuesta.status).toBe(201)
  const { token } = (await respuesta.json()) as { token: string }
  expect((await pedir('GET', '/salas', token)).status).toBe(200)
})

test('el token temporal caduca', () => {
  let ahora = 0
  const sesiones = new Sesiones(() => ahora)
  const { token } = sesiones.abrir(ANA)
  expect(sesiones.usuario(token)).toEqual(ANA)
  ahora = 2 * 60 * 60 * 1000
  expect(sesiones.usuario(token)).toBeUndefined()
})
