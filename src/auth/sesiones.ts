import type { Usuario } from '../dominio/tipos'

interface Sesion {
  usuario: Usuario
  expira: number
}

export const DURACION_SEGUNDOS = 60 * 60

export class Sesiones {
  private readonly activas = new Map<string, Sesion>()

  constructor(private readonly ahora: () => number = Date.now) {}

  abrir(usuario: Usuario): { token: string; expira: string } {
    const token = `s_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`
    const expira = this.vencimiento()
    this.activas.set(token, { usuario, expira })
    return { token, expira: new Date(expira).toISOString() }
  }

  usuario(token: string): Usuario | undefined {
    const sesion = this.activas.get(token)
    if (!sesion) return undefined
    if (this.ahora() >= sesion.expira) {
      this.activas.delete(token)
      return undefined
    }
    return sesion.usuario
  }

  private vencimiento(): number {
    return this.ahora() + DURACION_SEGUNDOS
  }
}
