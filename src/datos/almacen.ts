import type { Reserva, Sala } from '../dominio/tipos'

/** Almacén en memoria. La interfaz es asíncrona para poder cambiarlo por una base de datos. */
export class Almacen {
  private readonly reservas = new Map<string, Reserva>()

  constructor(private readonly catalogo: Sala[]) {}

  async salas(): Promise<Sala[]> {
    return [...this.catalogo]
  }

  async sala(id: string): Promise<Sala | undefined> {
    return this.catalogo.find((sala) => sala.id === id)
  }

  async reservasDeSala(salaId: string): Promise<Reserva[]> {
    return this.ordenadas((reserva) => reserva.salaId === salaId)
  }

  async reservasDeUsuario(usuarioId: string): Promise<Reserva[]> {
    return this.ordenadas((reserva) => reserva.usuarioId === usuarioId)
  }

  async reserva(id: string): Promise<Reserva | undefined> {
    return this.reservas.get(id)
  }

  async guardar(reserva: Reserva): Promise<void> {
    this.reservas.set(reserva.id, reserva)
  }

  async eliminar(id: string): Promise<void> {
    this.reservas.delete(id)
  }

  private ordenadas(filtro: (reserva: Reserva) => boolean): Reserva[] {
    return [...this.reservas.values()].filter(filtro).sort((a, b) => a.inicio - b.inicio)
  }
}
