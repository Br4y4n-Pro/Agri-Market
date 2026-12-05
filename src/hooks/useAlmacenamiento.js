import { useState } from 'react'
import { leer, guardar } from '../services/almacen'

export function useAlmacenamiento(clave, valorInicial) {
  const [valor, setValor] = useState(() => leer(clave, valorInicial))

  const actualizar = (nuevo) => {
    const siguiente = typeof nuevo === 'function' ? nuevo(leer(clave, valor)) : nuevo
    guardar(clave, siguiente)
    setValor(siguiente)
  }

  return [valor, actualizar]
}
