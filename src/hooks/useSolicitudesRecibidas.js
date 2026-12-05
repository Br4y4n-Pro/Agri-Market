import { solicitudesRecibidas as solicitudesIniciales } from '../data/datos'
import { useAlmacenamiento } from './useAlmacenamiento'

export function useSolicitudesRecibidas() {
  const [solicitudes, setSolicitudes] = useAlmacenamiento('solicitudesRecibidas', solicitudesIniciales)

  const responder = (id, estado) => setSolicitudes((lista) => lista.map((s) => (s.id === id ? { ...s, estado } : s)))

  const recibir = (datos) => setSolicitudes((lista) => [{ id: Date.now(), fecha: 'Ahora', estado: 'Nueva', ...datos }, ...lista])

  return { solicitudes, responder, recibir }
}

export function resumirSolicitudes(solicitudes) {
  const aceptadas = solicitudes.filter((s) => s.estado === 'Aceptada')
  const conteo = {}
  solicitudes.forEach((s) => { conteo[s.producto] = (conteo[s.producto] || 0) + 1 })
  return {
    total: solicitudes.length,
    nuevas: solicitudes.filter((s) => s.estado === 'Nueva').length,
    aceptadas: aceptadas.length,
    rechazadas: solicitudes.filter((s) => s.estado === 'Rechazada').length,
    vendido: aceptadas.reduce((suma, s) => suma + s.total, 0),
    masPedidos: Object.entries(conteo).sort((a, b) => b[1] - a[1]),
  }
}
