import { misSolicitudes as solicitudesIniciales } from '../data/datos'
import { useAlmacenamiento } from './useAlmacenamiento'
import { useSolicitudesRecibidas } from './useSolicitudesRecibidas'
import { useSesion } from './useSesion'

const estadoParaComprador = { Nueva: 'Pendiente', Aceptada: 'Aceptada', Rechazada: 'Rechazada' }

export function validarCantidad(kilos, disponible) {
  if (!Number.isInteger(kilos) || kilos < 1) return 'Pide al menos 1 kg.'
  if (kilos > disponible) return `Solo hay ${disponible} kg disponibles.`
  return ''
}

export function useMisSolicitudes() {
  const [solicitudes, setSolicitudes] = useAlmacenamiento('misSolicitudes', solicitudesIniciales)
  const { solicitudes: recibidas, recibir } = useSolicitudesRecibidas()
  const { sesion } = useSesion()

  const enviar = (producto, kilos) => {
    const nueva = {
      id: Date.now(),
      productoId: producto.id,
      producto: producto.nombre,
      productor: producto.productor,
      cantidad: kilos,
      total: kilos * producto.precio,
      fecha: 'Hoy',
      estado: 'Pendiente',
    }
    setSolicitudes((lista) => [nueva, ...lista])
    recibir({ id: nueva.id, comprador: sesion?.nombre || 'Comprador invitado', producto: producto.nombre, cantidad: kilos, total: nueva.total })
    return nueva
  }

  const conEstado = solicitudes.map((s) => {
    const respuesta = recibidas.find((r) => r.id === s.id)
    return respuesta ? { ...s, estado: estadoParaComprador[respuesta.estado] || s.estado } : s
  })

  return { solicitudes: conEstado, enviar }
}
