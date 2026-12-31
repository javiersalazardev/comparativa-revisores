import type { Autenticador } from '../auth/autenticador'
import { ErrorApi } from '../dominio/errores'
import type { ServicioReservas } from '../dominio/servicio'
import { leerObjeto, leerReserva } from './entrada'
import { error, json, presentar } from './respuestas'

export interface Dependencias {
  servicio: ServicioReservas
  autenticador: Autenticador
}

export function crearApp({ servicio, autenticador }: Dependencias): (peticion: Request) => Promise<Response> {
  async function atender(peticion: Request): Promise<Response> {
    const usuario = autenticador.autenticar(peticion)
    const url = new URL(peticion.url)
    const [recurso, id, subrecurso] = url.pathname.split('/').filter(Boolean)
    const ruta = `${peticion.method} ${recurso}`

    if (ruta === 'GET salas' && !id) return json({ salas: await servicio.salas() })
    if (ruta === 'GET salas' && id && subrecurso === 'reservas') {
      const reservas = await servicio.reservasDeSala(id)
      return json({ reservas: reservas.map(presentar) })
    }
    if (ruta === 'POST reservas' && !id) {
      const datos = leerReserva(await leerObjeto(peticion))
      return json(presentar(await servicio.crear(usuario, datos)), 201)
    }
    if (ruta === 'POST reservas' && id === 'recurrentes') {
      const cuerpo = await leerObjeto(peticion)
      const semanas = Number(cuerpo.semanas)
      const creadas = await servicio.crearSemanales(usuario, leerReserva(cuerpo), semanas)
      return json({ reservas: creadas.map(presentar) }, 201)
    }
    if (ruta === 'GET reservas' && id) return json(presentar(await servicio.obtener(usuario, id)))
    if (ruta === 'DELETE reservas' && id) {
      await servicio.cancelar(usuario, id)
      return new Response(null, { status: 204 })
    }
    throw new ErrorApi(404, 'no_encontrada', 'Ruta desconocida')
  }

  return (peticion) => atender(peticion).catch(error)
}
