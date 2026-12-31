import { crearApp } from './api/app'
import { Auditoria } from './auditoria'
import { Autenticador, cargarTokens } from './auth/autenticador'
import { Almacen } from './datos/almacen'
import { ServicioReservas } from './dominio/servicio'
import type { Sala } from './dominio/tipos'

export const SALAS: Sala[] = [
  { id: 'roble', nombre: 'Roble', capacidad: 4, precioHora: 100 },
  { id: 'cedro', nombre: 'Cedro', capacidad: 10, precioHora: 250 },
]

export function arrancar(entorno: Record<string, string | undefined>, escribir = (linea: string) => console.log(linea)) {
  const auditoria = new Auditoria(escribir)
  const tokens = cargarTokens(entorno.RESERVAS_TOKENS)
  const app = crearApp({
    servicio: new ServicioReservas(new Almacen(SALAS)),
    autenticador: new Autenticador(tokens, auditoria),
    auditoria,
  })
  const servidor = Bun.serve({ port: Number(entorno.PORT ?? 3000), fetch: app })
  auditoria.registrar('arranque', { puerto: servidor.port, usuarios: Object.fromEntries(tokens) })
  return servidor
}
