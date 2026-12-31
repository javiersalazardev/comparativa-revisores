import { arrancar } from './servidor'

const servidor = arrancar(process.env)
console.log(`Escuchando en ${servidor.url}`)
