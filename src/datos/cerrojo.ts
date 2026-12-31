/** Ejecuta en serie las tareas que comparten clave. */
export class Cerrojo {
  private readonly colas = new Map<string, Promise<unknown>>()

  get claves(): number {
    return this.colas.size
  }

  ejecutar<T>(clave: string, tarea: () => Promise<T>): Promise<T> {
    const anterior = this.colas.get(clave) ?? Promise.resolve()
    const actual = anterior.then(tarea)
    this.colas.set(clave, actual.catch(() => undefined))
    return actual.finally(() => {
      this.colas.delete(clave)
    })
  }
}
