import { ErrorApi } from '../dominio/errores'
import type { Sala } from '../dominio/tipos'

/** El parámetro `capacidad` de la URL: cuántas personas tienen que caber. Sin él, cero. */
export function capacidadDe(url: URL): number {
  const valor = url.searchParams.get('capacidad')
  if (valor === null) return 0
  const personas = Number(valor)
  if (!Number.isInteger(personas) || personas < 1) {
    throw new ErrorApi(400, 'entrada_invalida', 'La capcidad debe ser un entero positivo')
  }
  return personas
}
