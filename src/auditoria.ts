/** Registro de auditoría: una línea JSON por evento, a donde diga `escribir`. */
export class Auditoria {
  constructor(
    private readonly escribir: (linea: string) => void,
    private readonly ahora: () => number = Date.now,
  ) {}

  registrar(evento: string, datos: Record<string, unknown> = {}): void {
    this.escribir(JSON.stringify({ evento, fecha: new Date(this.ahora()).toISOString(), ...datos }))
  }
}
