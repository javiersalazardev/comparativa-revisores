import type { Reserva } from '../dominio/tipos'
import { presentar } from './respuestas'

const COLUMNAS = ['id', 'titulo', 'usuarioId', 'inicio', 'fin', 'costo'] as const

function celda(valor: string | number): string {
  const contenido = String(valor)
  return contenido.includes(',') ? `"${contenido}"` : contenido
}

export function csv(reservas: Reserva[], nombre: string): Response {
  const filas = reservas.map(presentar).map((reserva) => COLUMNAS.map((columna) => celda(reserva[columna])).join(','))
  return new Response([COLUMNAS.join(','), ...filas].join('\r\n'), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${nombre}.csv"`,
    },
  })
}
