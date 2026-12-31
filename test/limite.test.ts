import { expect, test } from 'bun:test'
import { montar, reserva } from './ayuda'

test('rechaza la cuarta reserva activa', async () => {
  const { pedir } = montar()
  for (const hora of ['08', '09', '10']) {
    expect((await pedir('POST', '/reservas', 'ana', reserva(`${hora}:00`, `${hora}:30`))).status).toBe(201)
  }
  const respuesta = await pedir('POST', '/reservas', 'ana', reserva('11:00', '11:30'))
  expect(respuesta.status).toBe(409)
  expect(await respuesta.json()).toMatchObject({ error: { codigo: 'limite_alcanzado' } })
  expect((await pedir('POST', '/reservas', 'beto', reserva('11:00', '11:30'))).status).toBe(201)
})
