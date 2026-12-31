import { ErrorApi } from './errores'

export const MS_HORA = 60 * 60 * 1000
export const MAX_HORAS = 12

const DESCUENTOS = [
  { desdeHoras: 4, descuento: 0.1 },
  { desdeHoras: 8, descuento: 0.2 },
]

interface Intervalo {
  inicio: number
  fin: number
}

export function validarIntervalo({ inicio, fin }: Intervalo): void {
  if (fin <= inicio) throw new ErrorApi(400, 'intervalo_invalido', 'El fin debe ser posterior al inicio')
  if (fin - inicio > MAX_HORAS * MS_HORA) {
    throw new ErrorApi(400, 'intervalo_invalido', `Una reserva no puede durar más de ${MAX_HORAS} horas`)
  }
}

/** Los intervalos son semiabiertos: una reserva puede empezar justo cuando termina otra. */
export function seSolapan(a: Intervalo, b: Intervalo): boolean {
  return a.inicio < b.fin && b.inicio < a.fin
}

function descuentoPara(horas: number): number {
  return DESCUENTOS.find((tramo) => horas >= tramo.desdeHoras)?.descuento ?? 0
}

/** Se cobra por hora empezada, con descuento en las reservas largas. */
export function calcularCosto(precioHora: number, { inicio, fin }: Intervalo): number {
  const horas = Math.ceil((fin - inicio) / MS_HORA)
  return Math.round(horas * precioHora * (1 - descuentoPara(horas)))
}
