export interface Sala {
  id: string
  nombre: string
  capacidad: number
  precioHora: number
}

export interface Reserva {
  id: string
  salaId: string
  usuarioId: string
  titulo: string
  /** Milisegundos desde la época. */
  inicio: number
  fin: number
  costo: number
  /** Expected number of attendees, when the client sends it. */
  asistentes?: number
}

export interface Usuario {
  id: string
  nombre: string
  rol: 'miembro' | 'admin'
}

export interface NuevaReserva {
  salaId: string
  titulo: string
  inicio: number
  fin: number
  asistentes?: number
}
