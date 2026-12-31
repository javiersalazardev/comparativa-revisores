import { expect, test } from 'bun:test'
import { montar } from './ayuda'

const salas = async (respuesta: Response) => ((await respuesta.json()) as { salas: { id: string }[] }).salas.map((s) => s.id)

test('solo las salas donde caben', async () => {
  const { pedir } = montar()
  expect(await salas(await pedir('GET', '/salas?capacidad=4'))).toEqual(['roble', 'cedro'])
  expect(await salas(await pedir('GET', '/salas?capacidad=5'))).toEqual(['cedro'])
  expect(await salas(await pedir('GET', '/salas?capacidad=11'))).toEqual([])
})

test.each(['0', '-2', '2.5', 'muchas'])('rechaza la capacidad %p', async (valor) => {
  expect((await montar().pedir('GET', `/salas?capacidad=${valor}`)).status).toBe(400)
})
