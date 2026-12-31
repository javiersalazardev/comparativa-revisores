import { crearApp } from './api/app'
import { Autenticador, cargarTokens } from './auth/autenticador'
import { Notificador } from './avisos/notificador'
import { Almacen } from './datos/almacen'
import { ServicioReservas } from './dominio/servicio'
import type { Sala } from './dominio/tipos'

export const SALAS: Sala[] = [
  { id: 'roble', nombre: 'Roble', capacidad: 4, precioHora: 100 },
  { id: 'cedro', nombre: 'Cedro', capacidad: 10, precioHora: 250 },
]

export function arrancar(entorno: Record<string, string | undefined>) {
  const destinos = (entorno.RESERVAS_WEBHOOKS ?? '').split(',').filter(Boolean)
  const app = crearApp({
    servicio: new ServicioReservas(new Almacen(SALAS), undefined, new Notificador(destinos)),
    autenticador: new Autenticador(cargarTokens(entorno.RESERVAS_TOKENS)),
  })
  return Bun.serve({ port: Number(entorno.PORT ?? 3000), fetch: app })
}
