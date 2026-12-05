import { useEffect, useState } from 'react'
import { leer, guardar } from '../services/almacen'

export function useAlmacenamiento(clave, valorInicial) {
  const [valor, setValor] = useState(() => leer(clave, valorInicial))

  useEffect(() => {
    guardar(clave, valor)
  }, [clave, valor])

  return [valor, setValor]
}
