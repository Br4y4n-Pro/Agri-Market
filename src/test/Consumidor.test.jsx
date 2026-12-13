import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { Catalogo, DetalleProducto, SolicitudEnviada, MisSolicitudes, filtrarProductos } from '../pages/Consumidor'
import { validarCantidad } from '../hooks/useMisSolicitudes'
import { leer, guardar } from '../services/almacen'
import { productos } from '../data/datos'

function abrir(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/producto/:id" element={<DetalleProducto />} />
        <Route path="/solicitud-enviada" element={<SolicitudEnviada />} />
        <Route path="/mis-solicitudes" element={<MisSolicitudes />} />
      </Routes>
    </MemoryRouter>,
  )
}

const filasCatalogo = () => screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/producto/'))

describe('filtrarProductos y validarCantidad', () => {
  it('oculta los productos agotados', () => {
    const lista = [{ ...productos[0], disponible: 0 }, productos[1]]
    expect(filtrarProductos(lista, null, '')).toEqual([productos[1]])
  })

  it('valida la cantidad pedida', () => {
    expect(validarCantidad(0, 10)).toBe('Pide al menos 1 kg.')
    expect(validarCantidad(2.5, 10)).toBe('Pide al menos 1 kg.')
    expect(validarCantidad(11, 10)).toBe('Solo hay 10 kg disponibles.')
    expect(validarCantidad(3, 10)).toBe('')
  })
})

describe('Catálogo', () => {
  it('muestra lo que publicó el productor', () => {
    guardar('productos', [...productos, { id: 9, nombre: 'Mora de Castilla', categoria: 'Frutas', productor: 'Finca La Esperanza', precio: 4500, disponible: 15, icono: 'frutas' }])
    abrir('/catalogo')
    expect(screen.getByText('Mora de Castilla')).toBeInTheDocument()
    expect(filasCatalogo()).toHaveLength(4)
  })

  it('busca por nombre sin importar mayúsculas', async () => {
    const usuario = userEvent.setup()
    abrir('/catalogo')
    await usuario.type(screen.getByLabelText('Buscar un producto'), 'PAPA')
    expect(filasCatalogo()).toHaveLength(1)
    expect(screen.getByText('Papa criolla')).toBeInTheDocument()
  })

  it('avisa cuando la búsqueda no encuentra nada', async () => {
    const usuario = userEvent.setup()
    abrir('/catalogo')
    await usuario.type(screen.getByLabelText('Buscar un producto'), 'aguacate')
    expect(screen.getByText('No encontramos productos con esa búsqueda.')).toBeInTheDocument()
  })

  it('filtra por categoría y vuelve a mostrar todo', async () => {
    const usuario = userEvent.setup()
    abrir('/catalogo?vista=categorias')
    const hortalizas = screen.getByRole('button', { name: /Hortalizas/ })
    expect(hortalizas).toHaveTextContent('2')
    await usuario.click(hortalizas)
    expect(hortalizas).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Productos: Hortalizas')).toBeInTheDocument()
    expect(filasCatalogo()).toHaveLength(2)
    await usuario.click(screen.getByRole('button', { name: 'Ver todos los productos' }))
    expect(filasCatalogo()).toHaveLength(3)
    await usuario.click(hortalizas)
    await usuario.click(hortalizas)
    expect(filasCatalogo()).toHaveLength(3)
  })
})

describe('Detalle del producto', () => {
  it('envía la solicitud y le llega al productor', async () => {
    const usuario = userEvent.setup()
    guardar('sesion', { nombre: 'Tatiana Gómez', correo: 'comprador@agrimarket.co', rol: 'consumidor' })
    abrir('/producto/2')
    await usuario.click(screen.getByRole('button', { name: 'Agregar un kilo' }))
    await usuario.click(screen.getByRole('button', { name: 'Agregar un kilo' }))
    await usuario.click(screen.getByRole('button', { name: 'Quitar un kilo' }))
    await usuario.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
    expect(screen.getByText('Tu solicitud fue enviada')).toBeInTheDocument()
    expect(screen.getByText('Papa criolla, 2 kg')).toBeInTheDocument()
    expect(leer('misSolicitudes', [])[0]).toMatchObject({ producto: 'Papa criolla', cantidad: 2, total: 6000, estado: 'Pendiente' })
    expect(leer('solicitudesRecibidas', [])[0]).toMatchObject({ comprador: 'Tatiana Gómez', producto: 'Papa criolla', estado: 'Nueva' })
  })

  it('no deja pedir más de lo disponible ni menos de 1 kg', async () => {
    const usuario = userEvent.setup()
    abrir('/producto/2')
    const kilos = screen.getByLabelText('Cantidad a pedir (kg)')
    await usuario.clear(kilos)
    await usuario.type(kilos, '25')
    expect(screen.getByRole('alert')).toHaveTextContent('Solo hay 20 kg disponibles.')
    expect(screen.getByRole('button', { name: 'Enviar solicitud' })).toBeDisabled()
    await usuario.clear(kilos)
    expect(screen.getByRole('alert')).toHaveTextContent('Pide al menos 1 kg.')
  })

  it('muestra la descripción y el encargado cuando existen', () => {
    guardar('productos', [{ ...productos[1], descripcion: 'Lavada y seleccionada' }])
    abrir('/producto/2')
    expect(screen.getByText('Lavada y seleccionada')).toBeInTheDocument()
    expect(screen.getByText(/Doña Rosa/)).toBeInTheDocument()
  })

  it('avisa si el producto ya no existe', () => {
    abrir('/producto/999')
    expect(screen.getByText('Este producto ya no está publicado.')).toBeInTheDocument()
  })

  it('envía como comprador invitado si no hay sesión', async () => {
    const usuario = userEvent.setup()
    abrir('/producto/1')
    await usuario.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
    expect(leer('solicitudesRecibidas', [])[0].comprador).toBe('Comprador invitado')
  })
})

describe('Solicitud enviada', () => {
  it('sin datos de navegación muestra la última solicitud', () => {
    abrir('/solicitud-enviada')
    expect(screen.getByText('Papa criolla, 3 kg')).toBeInTheDocument()
  })

  it('no se rompe si no hay solicitudes', () => {
    guardar('misSolicitudes', [])
    abrir('/solicitud-enviada')
    expect(screen.getByText('Tu solicitud fue enviada')).toBeInTheDocument()
  })

  it('usa un ícono genérico si el producto ya no existe', () => {
    guardar('misSolicitudes', [{ id: 1, producto: 'Café', productor: 'X', cantidad: 1, total: 1000, fecha: 'Hoy', estado: 'Pendiente' }])
    abrir('/solicitud-enviada')
    expect(screen.getByText('Café, 1 kg')).toBeInTheDocument()
  })
})

describe('Mis solicitudes', () => {
  it('muestra el estado que decidió el productor', () => {
    guardar('misSolicitudes', [
      { id: 1, producto: 'Mora', productor: 'Finca', cantidad: 2, total: 9000, fecha: 'Hoy', estado: 'Pendiente' },
      { id: 2, producto: 'Papa', productor: 'Finca', cantidad: 1, total: 3000, fecha: 'Hoy', estado: 'Pendiente' },
      { id: 3, producto: 'Ñame', productor: 'Finca', cantidad: 1, total: 3000, fecha: 'Hoy', estado: 'Pendiente' },
    ])
    guardar('solicitudesRecibidas', [
      { id: 1, comprador: 'Ana', producto: 'Mora', cantidad: 2, total: 9000, fecha: 'Hoy', estado: 'Aceptada' },
      { id: 2, comprador: 'Ana', producto: 'Papa', cantidad: 1, total: 3000, fecha: 'Hoy', estado: 'Nueva' },
      { id: 3, comprador: 'Ana', producto: 'Ñame', cantidad: 1, total: 3000, fecha: 'Hoy', estado: 'Otro' },
    ])
    abrir('/mis-solicitudes')
    expect(within(screen.getByText('Mora · 2 kg').closest('li')).getByText('Aceptada')).toBeInTheDocument()
    expect(within(screen.getByText('Papa · 1 kg').closest('li')).getByText('Pendiente')).toBeInTheDocument()
    expect(within(screen.getByText('Ñame · 1 kg').closest('li')).getByText('Pendiente')).toBeInTheDocument()
  })

  it('avisa cuando no hay solicitudes', () => {
    guardar('misSolicitudes', [])
    abrir('/mis-solicitudes')
    expect(screen.getByText(/Todavía no has enviado solicitudes/)).toBeInTheDocument()
  })
})
