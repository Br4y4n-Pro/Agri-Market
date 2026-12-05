import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSolicitudesRecibidas, resumirSolicitudes } from '../hooks/useSolicitudesRecibidas'
import { useProductos } from '../hooks/useProductos'

describe('useSolicitudesRecibidas', () => {
  it('recibe una solicitud nueva del consumidor y la pone de primera', () => {
    const { result } = renderHook(() => useSolicitudesRecibidas())
    act(() => result.current.recibir({ comprador: 'Pedro', producto: 'Mora', cantidad: 2, total: 9000 }))
    expect(result.current.solicitudes[0]).toMatchObject({ comprador: 'Pedro', estado: 'Nueva', fecha: 'Ahora' })
    expect(result.current.solicitudes).toHaveLength(4)
  })
})

describe('resumirSolicitudes', () => {
  it('cuenta vacío cuando no hay solicitudes', () => {
    expect(resumirSolicitudes([])).toEqual({ total: 0, nuevas: 0, aceptadas: 0, rechazadas: 0, vendido: 0, masPedidos: [] })
  })
})

describe('useProductos', () => {
  it('usa un ícono genérico si la categoría no existe', () => {
    const { result } = renderHook(() => useProductos())
    let nuevo
    act(() => { nuevo = result.current.publicar({ nombre: 'Café', categoria: 'Otra', precio: 1, disponible: 1 }) })
    expect(nuevo.icono).toBe('canasta')
    expect(result.current.productos[0].nombre).toBe('Café')
  })
})
