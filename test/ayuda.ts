import { crearApp } from '../src/api/app'
import { Autenticador } from '../src/auth/autenticador'
import { Almacen } from '../src/datos/almacen'
import { ServicioReservas } from '../src/dominio/servicio'
import type { Usuario } from '../src/dominio/tipos'
import { SALAS } from '../src/servidor'

export const ANA: Usuario = { id: 'u1', nombre: 'Ana', rol: 'miembro' }
export const BETO: Usuario = { id: 'u2', nombre: 'Beto', rol: 'miembro' }
export const ADMIN: Usuario = { id: 'u0', nombre: 'Root', rol: 'admin' }

export function montar() {
  let siguiente = 0
  const servicio = new ServicioReservas(new Almacen(SALAS), () => `r${++siguiente}`)
  const tokens = new Map([['ana', ANA], ['beto', BETO], ['admin', ADMIN]])
  const app = crearApp({ servicio, autenticador: new Autenticador(tokens) })
  const pedir = (metodo: string, ruta: string, token = 'ana', cuerpo?: unknown) =>
    app(new Request(`http://localhost${ruta}`, {
      method: metodo,
      headers: { authorization: `Bearer ${token}` },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    }))
  return { servicio, pedir }
}

export const reserva = (inicio: string, fin: string, salaId = 'roble') => ({
  salaId,
  titulo: 'Planeación',
  inicio: `2030-01-15T${inicio}:00.000Z`,
  fin: `2030-01-15T${fin}:00.000Z`,
})
