import { expect, test } from 'bun:test'
import { leerPagina, paginar } from '../src/api/paginacion'

test('devuelve la página pedida', () => {
  expect(paginar([1, 2, 3, 4], 2, 2)).toEqual({ datos: [3, 4], pagina: 2, tamano: 2, total: 4, paginas: 2 })
})

test('acota los parámetros', () => {
  expect(leerPagina(new URLSearchParams())).toEqual({ pagina: 1, tamano: 20 })
  expect(leerPagina(new URLSearchParams('pagina=-3&tamano=1000'))).toEqual({ pagina: 1, tamano: 100 })
})
