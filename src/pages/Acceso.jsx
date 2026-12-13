import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Campo } from '../components/Ui'
import Icono from '../components/Icono'
import { useSesion, validarIngreso, validarRegistro } from '../hooks/useSesion'

const inicioDe = (rol) => (rol === 'productor' ? '/productor' : '/catalogo')

function PanelAcceso({ children }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-2">
      <section className="flex flex-col justify-between bg-cover bg-center p-8 text-white md:p-12"
        style={{ backgroundImage: 'linear-gradient(to bottom right, rgba(11,143,22,.85), rgba(0,100,0,.92)), url(/campo.jpg)' }}>
        <p className="text-h2 font-bold">AgriMarket</p>
        <div className="my-10 md:my-0">
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">Del campo colombiano<br />a tu mesa.</h1>
          <p className="mt-3 max-w-sm text-white/90">Conectamos pequeños productores con personas que quieren comprar fresco y directo.</p>
        </div>
        <div className="hidden md:block">
          <p className="font-semibold">Un mercado más cercano.</p>
          <p className="text-sm text-white/80">Sin intermediarios, con precios claros desde el principio.</p>
        </div>
      </section>
      <section className="flex items-center justify-center bg-white px-6 py-10">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </div>
  )
}

function CampoConError({ error, id, ...props }) {
  return (
    <div>
      <Campo id={id} aria-invalid={!!error} aria-describedby={`error-${id}`} {...props} />
      {error && <p id={`error-${id}`} role="alert" className="mt-1 text-xs text-error">{error}</p>}
    </div>
  )
}

export function Login() {
  const navegar = useNavigate()
  const { ingresar } = useSesion()
  const [errores, setErrores] = useState({})

  const enviar = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const datos = { correo: f.get('correo').trim(), clave: f.get('clave') }
    const encontrados = validarIngreso(datos)
    if (!Object.keys(encontrados).length) {
      const sesion = ingresar(datos.correo, datos.clave)
      if (sesion) return navegar(inicioDe(sesion.rol))
      encontrados.general = 'El correo o la contraseña no coinciden.'
    }
    setErrores(encontrados)
  }

  return (
    <PanelAcceso>
      <h2 className="text-h1">Bienvenido de nuevo</h2>
      <p className="mt-1 text-badge font-normal text-gris">Ingresa con tu correo para continuar.</p>
      <form noValidate className="mt-8 space-y-5" onSubmit={enviar}>
        <CampoConError id="correo" name="correo" etiqueta="Correo electrónico" type="email" placeholder="ejemplo@correo.com" autoComplete="email" error={errores.correo} />
        <CampoConError id="clave" name="clave" etiqueta="Contraseña" type="password" placeholder="••••••••" autoComplete="current-password" error={errores.clave} />
        {errores.general && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-error">{errores.general}</p>}
        <button className="btn-primario w-full">Ingresar</button>
      </form>
      <p className="mt-6 text-center text-badge font-normal text-gris">¿Es tu primera vez en AgriMarket?</p>
      <Link to="/registro" className="btn-secundario mt-2 w-full">Crear cuenta nueva</Link>
      <p className="mt-2 text-center text-xs text-gris">
        ¿Solo quieres mirar? <Link to="/catalogo" className="text-primario underline">Ver el catálogo</Link>
      </p>
      <div className="mt-6 rounded-xl bg-crema p-4 text-xs text-gris">
        <p className="font-semibold text-bosque">Cuentas de prueba (contraseña: agri2026)</p>
        <p>Productor: productor@agrimarket.co</p>
        <p>Comprador: comprador@agrimarket.co</p>
      </div>
    </PanelAcceso>
  )
}

export function Registro() {
  const [rol, setRol] = useState('productor')
  const [errores, setErrores] = useState({})
  const navegar = useNavigate()
  const { usuarios, registrar } = useSesion()

  const opcion = (valor, texto, icono) => (
    <button type="button" onClick={() => setRol(valor)} aria-pressed={rol === valor}
      className={`flex flex-1 flex-col items-center rounded-xl border-2 p-4 text-badge transition ${rol === valor ? 'border-primario bg-primario-claro text-primario-oscuro' : 'border-gris-claro text-gris'}`}>
      <Icono nombre={icono} className="h-7 w-7 text-primario" />{texto}
    </button>
  )

  const enviar = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const datos = {
      rol,
      nombre: f.get('nombre').trim(),
      correo: f.get('correo').trim().toLowerCase(),
      celular: f.get('celular').trim(),
      finca: (f.get('finca') || '').trim(),
      municipio: (f.get('municipio') || '').trim(),
      clave: f.get('clave'),
    }
    const encontrados = validarRegistro(datos, usuarios)
    setErrores(encontrados)
    if (Object.keys(encontrados).length) return
    registrar(datos)
    navegar(inicioDe(rol))
  }

  return (
    <PanelAcceso>
      <h2 className="text-h1">Crea tu cuenta</h2>
      <p className="mt-1 text-badge font-normal text-gris">Elige cómo vas a usar AgriMarket.</p>
      <div className="mt-6 flex gap-3">
        {opcion('productor', 'Soy productor', 'productor')}
        {opcion('consumidor', 'Soy comprador', 'catalogo')}
      </div>
      <form noValidate className="mt-6 space-y-4" onSubmit={enviar}>
        <CampoConError id="nombre" name="nombre" etiqueta="Nombre completo" placeholder="Carlos Pérez" autoComplete="name" error={errores.nombre} />
        <CampoConError id="correo-r" name="correo" etiqueta="Correo electrónico" type="email" placeholder="ejemplo@correo.com" autoComplete="email" error={errores.correo} />
        <CampoConError id="celular" name="celular" etiqueta="Celular" type="tel" placeholder="300 123 4567" autoComplete="tel" error={errores.celular} />
        {rol === 'productor' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <CampoConError id="finca" name="finca" etiqueta="Nombre de la finca" placeholder="Finca La Esperanza" error={errores.finca} />
            <CampoConError id="municipio" name="municipio" etiqueta="Municipio" placeholder="Zipaquirá" error={errores.municipio} />
          </div>
        )}
        <CampoConError id="clave-r" name="clave" etiqueta="Contraseña" type="password" placeholder="Mínimo 8 caracteres" autoComplete="new-password" error={errores.clave} />
        <button className="btn-primario w-full">Crear cuenta</button>
      </form>
      <p className="mt-6 text-center text-badge font-normal text-gris">
        ¿Ya tienes cuenta? <Link to="/" className="font-semibold text-primario underline">Ingresar</Link>
      </p>
    </PanelAcceso>
  )
}
