import { expect, test } from 'bun:test'
import { montar, reserva } from './ayuda'

test('exporta las reservas como CSV', async () => {
  const { pedir } = montar()
  await pedir('POST', '/reservas', 'ana', { ...reserva('10:00', '11:00'), titulo: 'Diseño, fase 2' })
  const respuesta = await pedir('GET', '/salas/roble/reservas.csv')
  expect(respuesta.headers.get('content-type')).toContain('text/csv')
  const [cabecera, fila] = (await respuesta.text()).split('\r\n')
  expect(cabecera).toBe('id,titulo,usuarioId,inicio,fin,costo')
  expect(fila).toStartWith('r1,"Diseño, fase 2",u1,')
})
