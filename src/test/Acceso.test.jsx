import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { Login, Registro } from '../pages/Acceso'
import { validarRegistro, usuariosDePrueba } from '../hooks/useSesion'
import { leer } from '../services/almacen'

function abrir(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/productor" element={<p>Panel del productor</p>} />
        <Route path="/catalogo" element={<p>Catálogo</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

async function ingresar(correo, clave) {
  const usuario = userEvent.setup()
  abrir('/')
  if (correo) await usuario.type(screen.getByLabelText('Correo electrónico'), correo)
  if (clave) await usuario.type(screen.getByLabelText('Contraseña'), clave)
  await usuario.click(screen.getByRole('button', { name: 'Ingresar' }))
}

const base = { rol: 'consumidor', nombre: 'Luis Rojas', correo: 'luis@correo.com', celular: '3001112233', finca: '', municipio: '', clave: '12345678' }

describe('validarRegistro', () => {
  it('acepta datos correctos', () => {
    expect(validarRegistro(base, usuariosDePrueba)).toEqual({})
  })

  it('pide finca y municipio solo al productor', () => {
    expect(Object.keys(validarRegistro({ ...base, rol: 'productor' }, usuariosDePrueba))).toEqual(['finca', 'municipio'])
  })
})

describe('Inicio de sesión', () => {
  it('el productor de prueba entra a su panel y queda la sesión guardada', async () => {
    await ingresar('productor@agrimarket.co', 'agri2026')
    expect(screen.getByText('Panel del productor')).toBeInTheDocument()
    expect(leer('sesion', null)).toMatchObject({ rol: 'productor', nombre: 'Doña Rosa' })
  })

  it('el comprador de prueba entra al catálogo', async () => {
    await ingresar('Comprador@AgriMarket.co', 'agri2026')
    expect(screen.getByText('Catálogo')).toBeInTheDocument()
  })

  it('pide correo y contraseña si están vacíos', async () => {
    await ingresar('', '')
    expect(screen.getAllByRole('alert')).toHaveLength(2)
    expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('aria-invalid', 'true')
  })

  it('avisa si la contraseña no coincide', async () => {
    await ingresar('productor@agrimarket.co', 'otraclave')
    expect(screen.getByRole('alert')).toHaveTextContent('El correo o la contraseña no coinciden.')
    expect(leer('sesion', null)).toBeNull()
  })
})

describe('Registro', () => {
  it('registra un comprador y lo lleva al catálogo', async () => {
    const usuario = userEvent.setup()
    abrir('/registro')
    await usuario.click(screen.getByRole('button', { name: 'Soy comprador' }))
    expect(screen.queryByLabelText('Nombre de la finca')).not.toBeInTheDocument()
    await usuario.type(screen.getByLabelText('Nombre completo'), 'Luis Rojas')
    await usuario.type(screen.getByLabelText('Correo electrónico'), 'Luis@Correo.com')
    await usuario.type(screen.getByLabelText('Celular'), '300 111 2233')
    await usuario.type(screen.getByLabelText('Contraseña'), '12345678')
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    expect(screen.getByText('Catálogo')).toBeInTheDocument()
    expect(leer('usuarios', []).at(-1)).toMatchObject({ correo: 'luis@correo.com', rol: 'consumidor' })
  })

  it('registra un productor con su finca', async () => {
    const usuario = userEvent.setup()
    abrir('/registro')
    await usuario.type(screen.getByLabelText('Nombre completo'), 'Carlos Pérez')
    await usuario.type(screen.getByLabelText('Correo electrónico'), 'carlos@correo.com')
    await usuario.type(screen.getByLabelText('Celular'), '3112223344')
    await usuario.type(screen.getByLabelText('Nombre de la finca'), 'El Encanto')
    await usuario.type(screen.getByLabelText('Municipio'), 'Tausa')
    await usuario.type(screen.getByLabelText('Contraseña'), 'clavesegura')
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    expect(screen.getByText('Panel del productor')).toBeInTheDocument()
  })

  it('muestra los errores y no deja repetir un correo', async () => {
    const usuario = userEvent.setup()
    abrir('/registro')
    await usuario.type(screen.getByLabelText('Correo electrónico'), 'productor@agrimarket.co')
    await usuario.type(screen.getByLabelText('Celular'), '12345')
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    expect(screen.getByText('Ya hay una cuenta con ese correo.')).toBeInTheDocument()
    expect(screen.getByText('El celular debe tener 10 números y empezar por 3.')).toBeInTheDocument()
    expect(screen.getAllByRole('alert')).toHaveLength(6)
    expect(leer('sesion', null)).toBeNull()
  })

  it('pide un correo con formato válido', async () => {
    const usuario = userEvent.setup()
    abrir('/registro')
    await usuario.type(screen.getByLabelText('Correo electrónico'), 'correo-sin-arroba')
    await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    expect(screen.getByText('Escribe un correo válido, por ejemplo nombre@correo.com.')).toBeInTheDocument()
  })
})
