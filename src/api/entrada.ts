import { ErrorApi } from '../dominio/errores'
import type { NuevaReserva } from '../dominio/tipos'

const invalida = (mensaje: string) => new ErrorApi(400, 'entrada_invalida', mensaje)

export async function leerObjeto(peticion: Request): Promise<Record<string, unknown>> {
  const cuerpo: unknown = await peticion.json().catch(() => null)
  if (typeof cuerpo !== 'object' || cuerpo === null) throw invalida('El cuerpo debe ser un objeto JSON')
  return cuerpo as Record<string, unknown>
}

export function texto(cuerpo: Record<string, unknown>, campo: string): string {
  const valor = cuerpo[campo]
  if (typeof valor !== 'string' || !valor.trim()) throw invalida(`Falta el campo ${campo}`)
  return valor.trim()
}

export function fecha(cuerpo: Record<string, unknown>, campo: string): number {
  const valor = Date.parse(texto(cuerpo, campo))
  if (Number.isNaN(valor)) throw invalida(`El campo ${campo} no es una fecha válida`)
  return valor
}

export const MAX_TITULO = 120

function titulo(cuerpo: Record<string, unknown>): string {
  const valor = texto(cuerpo, 'titulo')
  if ([...valor].length > MAX_TITULO) throw invalida(`El título admite como máximo ${MAX_TITULO} caracteres`)
  return valor
}

export function leerReserva(cuerpo: Record<string, unknown>): NuevaReserva {
  return {
    salaId: texto(cuerpo, 'salaId'),
    titulo: titulo(cuerpo),
    inicio: fecha(cuerpo, 'inicio'),
    fin: fecha(cuerpo, 'fin'),
  }
}
