import { ErrorApi } from '../dominio/errores'
import type { Usuario } from '../dominio/tipos'
import { Sesiones } from './sesiones'

export class Autenticador {
  constructor(
    private readonly tokens: Map<string, Usuario>,
    readonly sesiones: Sesiones = new Sesiones(),
  ) {}

  autenticar(peticion: Request): Usuario {
    const [esquema, token] = (peticion.headers.get('authorization') ?? '').split(' ')
    const usuario = esquema === 'Bearer' && token ? (this.tokens.get(token) ?? this.sesiones.usuario(token)) : undefined
    if (!usuario) throw new ErrorApi(401, 'no_autenticado', 'Falta un token válido')
    return usuario
  }
}

/** Lee los tokens de un JSON `{ "<token>": Usuario }`. */
export function cargarTokens(json: string | undefined): Map<string, Usuario> {
  return new Map(Object.entries(JSON.parse(json ?? '{}') as Record<string, Usuario>))
}
