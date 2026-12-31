import { expect, test } from 'bun:test'
import { Cerrojo } from '../src/datos/cerrojo'

test('serializa las tareas de una clave y libera la entrada', async () => {
  const cerrojo = new Cerrojo()
  const orden: string[] = []
  const tarea = (nombre: string) => async () => {
    orden.push(`entra ${nombre}`)
    await Bun.sleep(1)
    orden.push(`sale ${nombre}`)
  }
  await Promise.all([cerrojo.ejecutar('a', tarea('1')), cerrojo.ejecutar('a', tarea('2'))])
  expect(orden).toEqual(['entra 1', 'sale 1', 'entra 2', 'sale 2'])
  expect(cerrojo.claves).toBe(0)
})

test('un fallo no bloquea la cola', async () => {
  const cerrojo = new Cerrojo()
  await expect(cerrojo.ejecutar('a', async () => Promise.reject(new Error('boom')))).rejects.toThrow('boom')
  expect(await cerrojo.ejecutar('a', async () => 1)).toBe(1)
})
