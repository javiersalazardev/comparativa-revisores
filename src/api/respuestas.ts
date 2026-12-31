import { ErrorApi } from '../dominio/errores'
import type { Reserva } from '../dominio/tipos'

export function json(cuerpo: unknown, estado = 200): Response {
  return Response.json(cuerpo, { status: estado })
}

export function error(causa: unknown): Response {
  if (causa instanceof ErrorApi) {
    return json({ error: { codigo: causa.codigo, mensaje: causa.message } }, causa.estado)
  }
  console.error(causa)
  return json({ error: { codigo: 'interno', mensaje: 'Error interno' } }, 500)
}

export function presentar(reserva: Reserva) {
  return {
    ...reserva,
    inicio: new Date(reserva.inicio).toISOString(),
    fin: new Date(reserva.fin).toISOString(),
  }
}
