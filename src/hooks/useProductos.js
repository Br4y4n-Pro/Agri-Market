import { productos as productosIniciales, categorias } from '../data/datos'
import { useAlmacenamiento } from './useAlmacenamiento'

const iconoDe = (categoria) => categorias.find((c) => c.nombre === categoria)?.icono || 'canasta'

export function useProductos() {
  const [productos, setProductos] = useAlmacenamiento('productos', productosIniciales)

  const publicar = (datos) => {
    const nuevo = { id: Date.now(), productor: 'Finca La Esperanza', origen: 'Zipaquirá, Cundinamarca', cosecha: 'hoy', icono: iconoDe(datos.categoria), ...datos }
    setProductos((lista) => [nuevo, ...lista])
    return nuevo
  }

  const editar = (id, cambios) => setProductos((lista) => lista.map((p) => (p.id === id ? { ...p, ...cambios } : p)))

  const retirar = (id) => setProductos((lista) => lista.filter((p) => p.id !== id))

  return { productos, publicar, editar, retirar }
}
