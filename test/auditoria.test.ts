import { describe, expect, test } from 'bun:test'
import { crearApp } from '../src/api/app'
import { Auditoria } from '../src/auditoria'
import { Autenticador } from '../src/auth/autenticador'
import { Almacen } from '../src/datos/almacen'
import { ServicioReservas } from '../src/dominio/servicio'
import { arrancar, SALAS } from '../src/servidor'
import { ANA } from './ayuda'

function montarConAuditoria() {
  const lineas: Record<string, unknown>[] = []
  const auditoria = new Auditoria((linea) => lineas.push(JSON.parse(linea)), () => Date.parse('2030-01-15T08:00:00.000Z'))
  const app = crearApp({
    servicio: new ServicioReservas(new Almacen(SALAS)),
    autenticador: new Autenticador(new Map([['ana', ANA]]), auditoria),
    auditoria,
  })
  const pedir = (ruta: string, token: string) => app(new Request(`http://localhost${ruta}`, { headers: { authorization: `Bearer ${token}` } }))
  return { lineas, pedir }
}

describe('auditoría', () => {
  test('registra cada petición con quién la hizo', async () => {
    const { lineas, pedir } = montarConAuditoria()
    await pedir('/salas', 'ana')
    expect(lineas).toEqual([expect.objectContaining({ evento: 'peticion', metodo: 'GET', ruta: '/salas', usuario: 'u1', fecha: '2030-01-15T08:00:00.000Z' })])
  })

  test('registra los accesos denegados', async () => {
    const { lineas, pedir } = montarConAuditoria()
    expect((await pedir('/salas', 'otro')).status).toBe(401)
    expect(lineas).toEqual([expect.objectContaining({ evento: 'acceso_denegado', esquema: 'Bearer' })])
  })

  test('registra el arranque', async () => {
    const lineas: string[] = []
    const servidor = arrancar({ PORT: '0' }, (linea) => lineas.push(linea))
    try {
      expect(JSON.parse(lineas[0]!)).toMatchObject({ evento: 'arranque', puerto: servidor.port })
    } finally {
      await servidor.stop(true)
    }
  })
})
