import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Layout from '../components/Layout'
import Icono from '../components/Icono'
import { Estado, Miniatura, Campo, Estadistica, Confirmacion } from '../components/Ui'
import { guardar, leer } from '../services/almacen'

const conRuta = (ui, ruta = '/') => render(<MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter>)

describe('Componentes del UI Kit', () => {
  it('Estado muestra el texto y usa un estilo neutro si no lo conoce', () => {
    render(<><Estado valor="Aceptada" /><Estado valor="Otro" /></>)
    expect(screen.getByText('Aceptada')).toHaveClass('text-primario-oscuro')
    expect(screen.getByText('Otro')).toHaveClass('bg-gray-100')
  })

  it('Miniatura usa la foto si existe y si no el ícono', () => {
    const { container } = render(<><Miniatura imagen="/papa.png" alt="Papa" tam="lg" /><Miniatura icono="frutas" /></>)
    expect(screen.getByRole('img', { name: 'Papa' })).toHaveClass('h-20')
    expect(container.querySelectorAll('svg')).toHaveLength(1)
  })

  it('Campo une la etiqueta con el campo y muestra la ayuda', () => {
    render(<Campo id="c" etiqueta="Correo" ayuda="Lo usamos para avisarte" />)
    expect(screen.getByLabelText('Correo')).toBeInTheDocument()
    expect(screen.getByText('Lo usamos para avisarte')).toBeInTheDocument()
  })

  it('Estadistica y Confirmacion muestran su contenido', () => {
    render(<><Estadistica titulo="Ventas" valor="$10.000" nota="Hoy" icono="dinero" /><Confirmacion titulo="Listo" texto="Guardado">Hijo</Confirmacion></>)
    expect(screen.getByText('$10.000')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Listo' })).toBeInTheDocument()
    expect(screen.getByText('Hijo')).toBeInTheDocument()
  })

  it('Icono dibuja uno genérico si el nombre no existe', () => {
    const { container } = render(<Icono nombre="no-existe" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Layout', () => {
  it('muestra el menú del productor con la opción activa', () => {
    conRuta(<Layout rol="productor" titulo="Mis productos" descripcion="Tus cosechas" accion={<button>Publicar</button>}>contenido</Layout>, '/productor/productos')
    expect(screen.getByRole('heading', { name: 'Mis productos' })).toBeInTheDocument()
    const menu = screen.getByRole('navigation', { name: 'Menú principal' })
    expect(menu).toHaveTextContent('Resumen')
    expect(screen.getAllByRole('link', { name: /Mis productos|Productos/ })[0]).toHaveClass('bg-activo')
  })

  it('en el comprador marca la opción indicada en activo', () => {
    conRuta(<Layout rol="consumidor" titulo="Catálogo" activo="/catalogo?vista=categorias">x</Layout>, '/catalogo')
    const categorias = screen.getAllByRole('link', { name: 'Categorías' })
    expect(categorias[0]).toHaveClass('bg-activo')
    expect(screen.getAllByRole('link', { name: 'Catálogo' })[0]).not.toHaveClass('bg-activo')
  })

  it('cerrar sesión borra la sesión guardada', async () => {
    const usuario = userEvent.setup()
    guardar('sesion', { nombre: 'Ana', rol: 'consumidor' })
    conRuta(<Layout rol="consumidor" titulo="Catálogo">x</Layout>, '/catalogo')
    await usuario.click(screen.getByRole('link', { name: 'Cerrar sesión' }))
    expect(leer('sesion', 'vacía')).toBeNull()
  })
})
