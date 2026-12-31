import { expect, test } from 'bun:test'
import { Notificador, type Aviso } from '../src/avisos/notificador'
import { Almacen } from '../src/datos/almacen'
import { ServicioReservas } from '../src/dominio/servicio'
import { SALAS } from '../src/servidor'
import { ANA } from './ayuda'

test('avisa de las altas y las cancelaciones', async () => {
  const enviados: string[] = []
  const notificador = new Notificador(['https://panel.example/avisos'], async (_url, opciones) => {
    enviados.push((JSON.parse(String(opciones.body)) as Aviso).tipo)
    return new Response(null, { status: 204 })
  })
  const servicio = new ServicioReservas(new Almacen(SALAS), () => 'r1', notificador)
  await servicio.crear(ANA, { salaId: 'roble', titulo: 'Demo', inicio: 0, fin: 1000 })
  await servicio.cancelar(ANA, 'r1')
  expect(enviados).toEqual(['creada', 'cancelada'])
})

test('falla si el destino rechaza el aviso', async () => {
  const notificador = new Notificador(['https://panel.example'], async () => new Response(null, { status: 500 }))
  const aviso: Aviso = { tipo: 'creada', reserva: { id: 'r1', salaId: 'roble', usuarioId: 'u1', titulo: 'Demo', inicio: 0, fin: 1, costo: 100 } }
  await expect(notificador.avisar(aviso)).rejects.toThrow('500')
})
