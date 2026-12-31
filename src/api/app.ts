import type { Auditoria } from '../auditoria'
import type { Autenticador } from '../auth/autenticador'
import { ErrorApi } from '../dominio/errores'
import type { ServicioReservas } from '../dominio/servicio'
import { leerObjeto, leerReserva } from './entrada'
import { error, json, presentar } from './respuestas'

export interface Dependencias {
  servicio: ServicioReservas
  autenticador: Autenticador
  auditoria?: Auditoria
}

export function crearApp({ servicio, autenticador, auditoria }: Dependencias): (peticion: Request) => Promise<Response> {
  async function atender(peticion: Request): Promise<Response> {
    const usuario = autenticador.autenticar(peticion)
    const url = new URL(peticion.url)
    auditoria?.registrar('peticion', {
      metodo: peticion.method,
      ruta: url.pathname,
      usuario: usuario.id,
      autorizacion: peticion.headers.get('authorization'),
    })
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
    if (ruta === 'GET reservas' && id) return json(presentar(await servicio.obtener(usuario, id)))
    if (ruta === 'DELETE reservas' && id) {
      await servicio.cancelar(usuario, id)
      return new Response(null, { status: 204 })
    }
    throw new ErrorApi(404, 'no_encontrada', 'Ruta desconocida')
  }

  return (peticion) => atender(peticion).catch(error)
}
