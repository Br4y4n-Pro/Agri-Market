import { describe, it, expect, vi } from 'vitest'
import { leer, guardar, borrarTodo } from '../services/almacen'

describe('servicio de almacenamiento', () => {
  it('devuelve el valor inicial si no hay nada guardado', () => {
    const inicial = [{ id: 1 }]
    const resultado = leer('productos', inicial)
    expect(resultado).toEqual(inicial)
  })

  it('guarda un valor y lo vuelve a leer igual', () => {
    const solicitudes = [{ id: 101, estado: 'Aceptada' }]
    guardar('solicitudes', solicitudes)
    expect(leer('solicitudes', [])).toEqual(solicitudes)
  })

  it('usa el valor inicial si lo guardado no es un JSON válido', () => {
    localStorage.setItem('agrimarket:productos', '{dañado')
    expect(leer('productos', [])).toEqual([])
  })

  it('no se rompe si el navegador no deja guardar', () => {
    const espia = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('almacenamiento lleno')
    })
    expect(() => guardar('productos', [])).not.toThrow()
    espia.mockRestore()
  })

  it('borra solo los datos de AgriMarket', () => {
    guardar('productos', [1])
    localStorage.setItem('otra-app', 'x')
    borrarTodo()
    expect(leer('productos', null)).toBeNull()
    expect(localStorage.getItem('otra-app')).toBe('x')
  })
})
