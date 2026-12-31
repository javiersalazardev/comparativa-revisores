import { expect, test } from 'bun:test'
import { calcularCosto, MS_HORA, seSolapan, validarIntervalo } from '../src/dominio/reglas'

test('cobra por hora empezada', () => {
  expect(calcularCosto(100, { inicio: 0, fin: MS_HORA })).toBe(100)
  expect(calcularCosto(100, { inicio: 0, fin: MS_HORA + 1 })).toBe(200)
})

test('descuenta las reservas largas', () => {
  expect(calcularCosto(100, { inicio: 0, fin: 3 * MS_HORA })).toBe(300)
  expect(calcularCosto(100, { inicio: 0, fin: 4 * MS_HORA })).toBe(360)
})

test('dos intervalos contiguos no se solapan', () => {
  expect(seSolapan({ inicio: 0, fin: 10 }, { inicio: 10, fin: 20 })).toBe(false)
  expect(seSolapan({ inicio: 0, fin: 11 }, { inicio: 10, fin: 20 })).toBe(true)
})

test('limita la duración', () => {
  expect(() => validarIntervalo({ inicio: 0, fin: 13 * MS_HORA })).toThrow('12 horas')
})
