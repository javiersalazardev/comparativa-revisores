export const TAMANO_POR_DEFECTO = 20
export const TAMANO_MAXIMO = 100

export function leerPagina(parametros: URLSearchParams) {
  const pagina = Math.max(1, Math.trunc(Number(parametros.get('pagina'))) || 1)
  const pedido = Math.trunc(Number(parametros.get('tamano'))) || TAMANO_POR_DEFECTO
  return { pagina, tamano: Math.min(TAMANO_MAXIMO, Math.max(1, pedido)) }
}

export function paginar<T>(elementos: T[], pagina: number, tamano: number) {
  const desde = (pagina - 1) * tamano
  return {
    datos: elementos.slice(desde, desde + tamano),
    pagina,
    tamano,
    total: elementos.length,
    paginas: Math.floor(elementos.length / tamano),
  }
}
