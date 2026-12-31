import type { Almacen } from '../datos/almacen'
import { Cerrojo } from '../datos/cerrojo'
import { ErrorApi } from './errores'
import { calcularCosto, seSolapan, validarIntervalo } from './reglas'
import type { NuevaReserva, Reserva, Sala, Usuario } from './tipos'

export class ServicioReservas {
  private readonly cerrojo = new Cerrojo()

  constructor(
    private readonly almacen: Almacen,
    private readonly generarId: () => string = () => crypto.randomUUID(),
  ) {}

  salas(): Promise<Sala[]> {
    return this.almacen.salas()
  }

  async reservasDeSala(salaId: string): Promise<Reserva[]> {
    await this.sala(salaId)
    return this.almacen.reservasDeSala(salaId)
  }

  async crear(usuario: Usuario, datos: NuevaReserva): Promise<Reserva> {
    validarIntervalo(datos)
    const sala = await this.sala(datos.salaId)
    return this.cerrojo.ejecutar(sala.id, async () => {
      const existentes = await this.almacen.reservasDeSala(sala.id)
      if (existentes.some((otra) => seSolapan(otra, datos))) {
        throw new ErrorApi(409, 'sala_ocupada', 'La sala ya está reservada en ese horario')
      }
      const reserva: Reserva = {
        ...datos,
        id: this.generarId(),
        usuarioId: usuario.id,
        costo: calcularCosto(sala.precioHora, datos),
      }
      await this.almacen.guardar(reserva)
      return reserva
    })
  }

  /** Mueve una reserva a otra sala, en el mismo horario. */
  async cambiarDeSala(usuario: Usuario, id: string, salaId: string): Promise<Reserva> {
    const reserva = await this.obtener(usuario, id)
    this.comprobarCambio(reserva, salaId)
    const destino = await this.sala(salaId)
    const existentes = await this.almacen.reservasDeSala(destino.id)
    if (existentes.some((otra) => seSolapan(otra, reserva))) {
      throw new ErrorApi(409, 'sala_ocupada', 'La sala ya está reservada en ese horario')
    }
    const movida = this.moverA(reserva, destino)
    await this.almacen.guardar(movida)
    return movida
  }

  async obtener(usuario: Usuario, id: string): Promise<Reserva> {
    const reserva = await this.almacen.reserva(id)
    if (!reserva) throw new ErrorApi(404, 'no_encontrada', 'La reserva no existe')
    if (reserva.usuarioId !== usuario.id && usuario.rol !== 'admin') {
      throw new ErrorApi(403, 'prohibido', 'La reserva es de otra persona')
    }
    return reserva
  }

  async cancelar(usuario: Usuario, id: string): Promise<void> {
    const reserva = await this.obtener(usuario, id)
    await this.almacen.eliminar(reserva.id)
  }

  private comprobarCambio(reserva: Reserva, salaId: string): void {
    if (reserva.salaId === salaId) {
      throw new ErrorApi(422, 'misma_sala', 'La reserva ya está en esa sala')
    }
  }

  private async sala(id: string): Promise<Sala> {
    const sala = await this.almacen.sala(id)
    if (!sala) throw new ErrorApi(404, 'no_encontrada', 'La sala no existe')
    return sala
  }

  /** La misma reserva, en la sala destino. */
  private moverA(reserva: Reserva, destino: Sala): Reserva {
    return { ...reserva, salaId: destino.id }
  }
}
