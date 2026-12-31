import type { Reserva } from '../dominio/tipos'

export interface Aviso {
  tipo: 'creada' | 'cancelada'
  reserva: Reserva
}

export type Enviar = (url: string, opciones: RequestInit) => Promise<Response>

export class Notificador {
  constructor(
    private readonly destinos: string[],
    private readonly enviar: Enviar = fetch,
  ) {}

  async avisar(aviso: Aviso): Promise<void> {
    for (const destino of this.destinos) {
      const respuesta = await this.enviar(destino, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(aviso),
        signal: AbortSignal.timeout(5000),
      })
      if (!respuesta.ok) throw new Error(`El aviso a ${destino} respondió ${respuesta.status}`)
    }
  }
}
