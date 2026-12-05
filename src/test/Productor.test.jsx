import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { PanelProductor, PublicarProducto, ProductoPublicado, MisProductos, SolicitudesRecibidas, ResumenVentas, validarProducto } from '../pages/Productor'
import { leer, guardar } from '../services/almacen'

function abrir(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/productor" element={<PanelProductor />} />
        <Route path="/productor/publicar" element={<PublicarProducto />} />
        <Route path="/productor/publicado" element={<ProductoPublicado />} />
        <Route path="/productor/productos" element={<MisProductos />} />
        <Route path="/productor/solicitudes" element={<SolicitudesRecibidas />} />
        <Route path="/productor/resumen" element={<ResumenVentas />} />
      </Routes>
    </MemoryRouter>,
  )
}

const cifra = (titulo) => screen.getByText(titulo).closest('div').parentElement

describe('validarProducto', () => {
  it('no devuelve errores si todo está bien', () => {
    expect(validarProducto({ nombre: 'Mora', categoria: 'Frutas', precio: 4000, disponible: 15 })).toEqual({})
  })

  it('marca cada campo que está mal', () => {
    const errores = validarProducto({ nombre: ' a ', categoria: '', precio: 0, disponible: 2.5 })
    expect(Object.keys(errores)).toEqual(['nombre', 'categoria', 'precio', 'disponible'])
  })
})

describe('Publicar producto', () => {
  it('publica el producto, muestra la confirmación y queda en Mis productos', async () => {
    const usuario = userEvent.setup()
    abrir('/productor/publicar')
    await usuario.type(screen.getByLabelText('Nombre del producto'), 'Mora de Castilla')
    await usuario.click(screen.getByRole('radio', { name: 'Frutas' }))
    await usuario.type(screen.getByLabelText('Precio por kilo (COP)'), '4500')
    await usuario.type(screen.getByLabelText('Cantidad disponible (kg)'), '15')
    await usuario.type(screen.getByLabelText('Descripción (opcional)'), 'Recién cosechada')
    await usuario.click(screen.getByRole('button', { name: 'Publicar ahora' }))
    expect(screen.getByText('Tu producto fue publicado')).toBeInTheDocument()
    expect(screen.getByText('Mora de Castilla, 15 kg')).toBeInTheDocument()
    const guardados = leer('productos', [])
    expect(guardados[0]).toMatchObject({ nombre: 'Mora de Castilla', categoria: 'Frutas', precio: 4500, disponible: 15, icono: 'frutas' })
  })

  it('no publica y muestra los errores si el formulario está vacío', async () => {
    const usuario = userEvent.setup()
    abrir('/productor/publicar')
    await usuario.click(screen.getByRole('button', { name: 'Publicar ahora' }))
    expect(screen.getAllByRole('alert')).toHaveLength(4)
    expect(screen.getByLabelText('Nombre del producto')).toHaveAttribute('aria-invalid', 'true')
    expect(leer('productos', null)).toBeNull()
  })
})

describe('Producto publicado', () => {
  it('sin datos de navegación muestra el último producto guardado', () => {
    abrir('/productor/publicado')
    expect(screen.getByText('Tomate chonto, 40 kg')).toBeInTheDocument()
  })

  it('no se rompe si no hay productos', () => {
    guardar('productos', [])
    abrir('/productor/publicado')
    expect(screen.getByText('Tu producto fue publicado')).toBeInTheDocument()
  })
})

describe('Mis productos', () => {
  it('edita el precio y la cantidad de un producto', async () => {
    const usuario = userEvent.setup()
    abrir('/productor/productos')
    await usuario.click(screen.getByRole('button', { name: 'Editar Papa criolla' }))
    const precio = screen.getByLabelText('Precio por kilo')
    await usuario.clear(precio)
    await usuario.type(precio, '3500')
    const kilos = screen.getByLabelText('Kilos disponibles')
    await usuario.clear(kilos)
    await usuario.type(kilos, '12')
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(screen.getByText('$3.500 / kg')).toBeInTheDocument()
    expect(leer('productos', []).find((p) => p.nombre === 'Papa criolla')).toMatchObject({ precio: 3500, disponible: 12 })
  })

  it('no deja guardar un precio en 0 y se puede cancelar', async () => {
    const usuario = userEvent.setup()
    abrir('/productor/productos')
    await usuario.click(screen.getByRole('button', { name: 'Editar Tomate chonto' }))
    await usuario.clear(screen.getByLabelText('Precio por kilo'))
    expect(screen.getByRole('alert')).toHaveTextContent('Revisa el precio y la cantidad.')
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled()
    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByText('$2.500 / kg')).toBeInTheDocument()
  })

  it('retira un producto y muestra el aviso cuando ya no queda ninguno', async () => {
    const usuario = userEvent.setup()
    guardar('productos', [{ id: 1, nombre: 'Tomate chonto', categoria: 'Hortalizas', precio: 2500, disponible: 40, icono: 'hortalizas' }])
    abrir('/productor/productos')
    await usuario.click(screen.getByRole('button', { name: 'Retirar Tomate chonto' }))
    expect(screen.queryByText('Tomate chonto')).not.toBeInTheDocument()
    expect(screen.getByText(/No tienes productos publicados/)).toBeInTheDocument()
    expect(leer('productos', null)).toEqual([])
  })
})

describe('Solicitudes recibidas', () => {
  it('acepta y rechaza solicitudes y el cambio queda guardado', async () => {
    const usuario = userEvent.setup()
    abrir('/productor/solicitudes')
    await usuario.click(screen.getByRole('button', { name: 'Aceptar solicitud de María López' }))
    await usuario.click(screen.getByRole('button', { name: 'Rechazar solicitud de Carlos Ramírez' }))
    const fila = screen.getByText('María López').closest('li')
    expect(within(fila).getByText('Aceptada')).toBeInTheDocument()
    expect(within(fila).queryByRole('button')).not.toBeInTheDocument()
    expect(leer('solicitudesRecibidas', []).map((s) => s.estado)).toEqual(['Aceptada', 'Rechazada', 'Aceptada'])
  })

  it('avisa cuando no hay solicitudes', () => {
    guardar('solicitudesRecibidas', [])
    abrir('/productor/solicitudes')
    expect(screen.getByText('Todavía no te han llegado solicitudes.')).toBeInTheDocument()
  })
})

describe('Panel del productor', () => {
  it('calcula las cifras con los datos guardados', () => {
    guardar('productos', [{ id: 1, nombre: 'Mora', categoria: 'Frutas', precio: 4000, disponible: 5, icono: 'frutas' }])
    abrir('/productor')
    expect(cifra('Productos publicados')).toHaveTextContent('1')
    expect(screen.getByText('1 por agotarse')).toBeInTheDocument()
    expect(cifra('Solicitudes nuevas')).toHaveTextContent('2')
    expect(cifra('Total vendido')).toHaveTextContent('$10.000')
  })

  it('dice que está al día cuando no hay solicitudes nuevas', () => {
    guardar('solicitudesRecibidas', [{ id: 1, comprador: 'Ana', producto: 'Papa', cantidad: 1, total: 3000, fecha: 'Hoy', estado: 'Aceptada' }])
    abrir('/productor')
    expect(screen.getByText('Estás al día')).toBeInTheDocument()
  })
})

describe('Resumen de ventas', () => {
  it('muestra totales, porcentaje y lo que más piden', () => {
    guardar('solicitudesRecibidas', [
      { id: 1, comprador: 'Ana', producto: 'Papa criolla', cantidad: 2, total: 6000, fecha: 'Hoy', estado: 'Aceptada' },
      { id: 2, comprador: 'Luis', producto: 'Papa criolla', cantidad: 1, total: 3000, fecha: 'Hoy', estado: 'Rechazada' },
      { id: 3, comprador: 'Eva', producto: 'Tomate chonto', cantidad: 4, total: 10000, fecha: 'Hoy', estado: 'Nueva' },
    ])
    abrir('/productor/resumen')
    expect(cifra('Solicitudes recibidas')).toHaveTextContent('3')
    expect(screen.getByText('33 % del total')).toBeInTheDocument()
    expect(cifra('Total vendido')).toHaveTextContent('$6.000')
    expect(screen.getByText('2 solicitudes')).toBeInTheDocument()
    expect(screen.getByText('1 solicitud')).toBeInTheDocument()
  })

  it('funciona sin solicitudes', () => {
    guardar('solicitudesRecibidas', [])
    abrir('/productor/resumen')
    expect(screen.getByText('Aún no hay solicitudes.')).toBeInTheDocument()
    expect(screen.getByText('0 % del total')).toBeInTheDocument()
  })
})
