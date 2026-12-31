import { describe, expect, test } from 'bun:test'
import { Almacen } from '../src/datos/almacen'
import { MS_HORA } from '../src/dominio/reglas'
import { ServicioReservas } from '../src/dominio/servicio'
import { SALAS } from '../src/servidor'
import { ADMIN, ANA } from './ayuda'

const INICIO = Date.parse('2030-01-15T10:00:00.000Z')

async function preparar(ahora: number) {
  const servicio = new ServicioReservas(new Almacen(SALAS), () => 'r1', () => ahora)
  await servicio.crear(ANA, { salaId: 'roble', titulo: 'Demo', inicio: INICIO, fin: INICIO + MS_HORA })
  return servicio
}

describe('cancelación con antelación', () => {
  test('deja cancelar con tiempo de sobra', async () => {
    const servicio = await preparar(INICIO - 3 * MS_HORA)
    await servicio.cancelar(ANA, 'r1')
    await expect(servicio.obtener(ANA, 'r1')).rejects.toThrow('no existe')
  })

  test('no deja cancelar a última hora', async () => {
    const servicio = await preparar(INICIO - MS_HORA / 2)
    try {
      await servicio.cancelar(ANA, 'r1')
    } catch (causa) {
      expect(causa).toMatchObject({ codigo: 'fuera_de_plazo' })
    }
  })

  test('un admin cancela a última hora', async () => {
    const servicio = await preparar(INICIO - MS_HORA / 2)
    await servicio.cancelar(ADMIN, 'r1')
    await expect(servicio.obtener(ADMIN, 'r1')).rejects.toThrow('no existe')
  })
})
