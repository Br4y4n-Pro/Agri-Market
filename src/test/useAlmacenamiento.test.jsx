import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAlmacenamiento } from '../hooks/useAlmacenamiento'
import { guardar } from '../services/almacen'

describe('useAlmacenamiento', () => {
  it('arranca con el valor inicial cuando no hay nada guardado', () => {
    const { result } = renderHook(() => useAlmacenamiento('productos', ['tomate']))
    expect(result.current[0]).toEqual(['tomate'])
  })

  it('arranca con lo que ya estaba guardado', () => {
    guardar('productos', ['papa'])
    const { result } = renderHook(() => useAlmacenamiento('productos', ['tomate']))
    expect(result.current[0]).toEqual(['papa'])
  })

  it('guarda el cambio y lo conserva al montar de nuevo (como recargar la página)', () => {
    const primera = renderHook(() => useAlmacenamiento('productos', []))
    act(() => primera.result.current[1](['cebolla']))
    primera.unmount()
    const segunda = renderHook(() => useAlmacenamiento('productos', []))
    expect(segunda.result.current[0]).toEqual(['cebolla'])
  })
})
