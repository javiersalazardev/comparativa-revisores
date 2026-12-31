import { ErrorApi } from './errores'

export const MS_HORA = 60 * 60 * 1000
export const MAX_HORAS = 12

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

/** Se cobra por hora empezada. */
export function calcularCosto(precioHora: number, { inicio, fin }: Intervalo): number {
  return Math.ceil((fin - inicio) / MS_HORA) * precioHora
}
