import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout'
import Icono from '../components/Icono'
import { Estado, Estadistica, Miniatura, Confirmacion } from '../components/Ui'
import { categorias, pesos } from '../data/datos'
import { useProductos } from '../hooks/useProductos'
import { useMisSolicitudes, validarCantidad } from '../hooks/useMisSolicitudes'

const botonSolicitudes = <Link to="/mis-solicitudes" className="btn-primario self-start">Mis solicitudes</Link>

export function filtrarProductos(productos, categoria, busqueda) {
  const texto = busqueda.trim().toLowerCase()
  return productos.filter((p) => p.disponible > 0 && (!categoria || p.categoria === categoria) && (!texto || p.nombre.toLowerCase().includes(texto)))
}

export function Catalogo() {
  const [params] = useSearchParams()
  const { productos } = useProductos()
  const [categoria, setCategoria] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const lista = filtrarProductos(productos, categoria, busqueda)
  const cuantos = (nombre) => filtrarProductos(productos, nombre, '').length

  return (
    <Layout rol="consumidor" titulo="Catálogo de productos" descripcion="Compra directo a los campesinos de Cundinamarca." accion={botonSolicitudes}
      activo={params.get('vista') === 'categorias' ? '/catalogo?vista=categorias' : undefined}>
      <div className="relative mb-6">
        <label htmlFor="buscar" className="sr-only">Buscar un producto</label>
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gris"><Icono nombre="buscar" /></span>
        <input id="buscar" type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Busca un producto, por ejemplo: papa criolla" className="campo pl-12" />
      </div>

      <section className="flex flex-col overflow-hidden rounded-2xl bg-banner text-white sm:flex-row">
        <div className="flex items-center justify-center bg-gradient-to-br from-red-500 to-orange-400 p-6 sm:w-2/5"><img src="/productos/tomate.webp" alt="" className="h-36 object-contain drop-shadow-lg" /></div>
        <div className="flex flex-1 items-center justify-between gap-4 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-activo">Productor destacado</p>
            <p className="mt-1 text-h1">Granja de tomates</p>
            <p className="text-sm text-white/85">Tomates cosechados en Fusagasugá y vendidos sin intermediarios.</p>
            <p className="mt-4 text-sm text-activo">Desde {pesos(2500)} / kg</p>
          </div>
          <span className="hidden text-activo sm:block"><Icono nombre="productor" className="h-10 w-10" /></span>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {categorias.map((c) => (
          <button key={c.nombre} onClick={() => setCategoria(categoria === c.nombre ? null : c.nombre)} aria-pressed={categoria === c.nombre}
            className={`text-left transition ${categoria === c.nombre ? 'ring-2 ring-primario rounded-xl' : ''}`}>
            <Estadistica titulo={c.nombre} valor={cuantos(c.nombre)} nota="productos disponibles" icono={c.icono} />
          </button>
        ))}
      </div>

      <div className="mt-8 mb-3 flex items-center justify-between">
        <h2 className="text-h2">{categoria ? `Productos: ${categoria}` : 'Productos disponibles'}</h2>
        {categoria && <button onClick={() => setCategoria(null)} className="text-sm font-semibold text-primario">Ver todos los productos</button>}
      </div>

      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
        <div className="hidden grid-cols-5 bg-crema px-4 py-3 text-xs font-semibold text-gris md:grid">
          <span>Producto</span><span>Productor</span><span>Precio</span><span>Estado</span><span>Cantidad</span>
        </div>
        <ul className="divide-y divide-black/5">
          {lista.map((p) => (
            <li key={p.id}>
              <Link to={`/producto/${p.id}`} className="grid grid-cols-2 items-center gap-2 px-4 py-4 hover:bg-hueso md:grid-cols-5">
                <span className="flex items-center gap-3"><Miniatura icono={p.icono} imagen={p.imagen} alt={p.nombre} />
                  <span><span className="block font-semibold">{p.nombre}</span><span className="text-xs text-gris">{p.categoria}</span></span>
                </span>
                <span className="text-right text-sm md:text-left">{p.productor}</span>
                <span className="font-semibold">{pesos(p.precio)} / kg</span>
                <span className="text-right md:text-left"><Estado valor="Disponible" /></span>
                <span className="hidden text-sm text-gris md:block">{p.disponible} kg</span>
              </Link>
            </li>
          ))}
          {lista.length === 0 && <li className="px-4 py-6 text-center text-sm text-gris">No encontramos productos con esa búsqueda.</li>}
        </ul>
      </div>
    </Layout>
  )
}

export function DetalleProducto() {
  const { id } = useParams()
  const navegar = useNavigate()
  const { productos } = useProductos()
  const { enviar } = useMisSolicitudes()
  const p = productos.find((x) => String(x.id) === id)
  const [kilos, setKilos] = useState(1)

  if (!p) {
    return (
      <Layout rol="consumidor" titulo="Producto no encontrado" activo="/catalogo">
        <div className="tarjeta text-center">
          <p className="text-gris">Este producto ya no está publicado.</p>
          <Link to="/catalogo" className="btn-primario mt-4">Volver al catálogo</Link>
        </div>
      </Layout>
    )
  }

  const error = validarCantidad(kilos, p.disponible)
  const pedir = () => {
    const solicitud = enviar(p, kilos)
    navegar('/solicitud-enviada', { state: { solicitud, producto: p } })
  }

  return (
    <Layout rol="consumidor" titulo="Detalle del producto" descripcion="Conoce el producto y a quien lo cultiva antes de hacer tu pedido." activo="/catalogo">
      <article className="tarjeta flex flex-col items-center text-center sm:p-10">
        <Miniatura icono={p.icono} imagen={p.imagen} alt={p.nombre} tam="lg" />
        <h2 className="mt-4 text-3xl font-bold text-primario">{p.nombre}</h2>
        <p className="mt-1 text-sm text-gris">{p.categoria} · Cosechada {p.cosecha} en {p.origen}</p>
        {p.descripcion && <p className="mt-2 max-w-lg text-sm">{p.descripcion}</p>}

        <div className="mt-6 w-full max-w-lg rounded-xl bg-crema p-5 text-left">
          <p className="text-h3">{pesos(p.precio)} / kg · Disponible: {p.disponible} kg</p>
          <p className="mt-1 text-sm text-gris">Productor: {p.productor}{p.encargado ? ` · ${p.encargado}` : ''}</p>
          <label htmlFor="kilos" className="etiqueta mt-4">Cantidad a pedir (kg)</label>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setKilos(Math.max(1, kilos - 1))} className="btn-secundario h-11 w-11 p-0" aria-label="Quitar un kilo">−</button>
            <input id="kilos" type="number" min="1" value={kilos} onChange={(e) => setKilos(Number(e.target.value))} aria-invalid={!!error} className="campo w-24 text-center" />
            <button type="button" onClick={() => setKilos(kilos + 1)} className="btn-secundario h-11 w-11 p-0" aria-label="Agregar un kilo">+</button>
            <span className="ml-auto font-semibold">Total: {pesos(error ? 0 : kilos * p.precio)}</span>
          </div>
          {error && <p role="alert" className="mt-2 text-sm text-error">{error}</p>}
        </div>

        <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <button disabled={!!error} onClick={pedir} className="btn-primario">Enviar solicitud</button>
          <Link to="/catalogo" className="btn-secundario">Volver al catálogo</Link>
        </div>
        <p className="mt-4 text-xs text-gris">El pago y la entrega se acuerdan directamente con el productor.</p>
      </article>
    </Layout>
  )
}

export function SolicitudEnviada() {
  const { state } = useLocation()
  const { productos } = useProductos()
  const { solicitudes } = useMisSolicitudes()
  const s = state?.solicitud || solicitudes[0]
  const p = state?.producto || productos.find((x) => x.nombre === s?.producto)
  return (
    <Layout rol="consumidor" titulo="Solicitud enviada" descripcion="Tu pedido ya le llegó al productor." activo="/mis-solicitudes">
      <Confirmacion titulo="Tu solicitud fue enviada" texto="El productor revisará tu pedido y lo verás aceptado o rechazado en Mis solicitudes.">
        {s && (
          <div className="mt-6 flex w-full max-w-md items-center gap-4 rounded-xl bg-crema p-4 text-left">
            <Miniatura icono={p?.icono || 'canasta'} imagen={p?.imagen} alt={s.producto} />
            <div>
              <p className="font-semibold">{s.producto}, {s.cantidad} kg</p>
              <p className="text-sm text-gris">{s.productor} · Total: {pesos(s.total)}</p>
              <Estado valor={s.estado} />
            </div>
          </div>
        )}
        <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link to="/mis-solicitudes" className="btn-primario">Ver mis solicitudes</Link>
          <Link to="/catalogo" className="btn-secundario">Seguir comprando</Link>
        </div>
      </Confirmacion>
    </Layout>
  )
}

export function MisSolicitudes() {
  const { solicitudes } = useMisSolicitudes()
  return (
    <Layout rol="consumidor" titulo="Mis solicitudes" descripcion="Revisa si el productor ya aceptó tu pedido.">
      {solicitudes.length === 0 && <p className="tarjeta text-center text-sm text-gris">Todavía no has enviado solicitudes. Busca un producto en el catálogo.</p>}
      <ul className="space-y-3">
        {solicitudes.map((s) => (
          <li key={s.id} className="tarjeta flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{s.producto} · {s.cantidad} kg</p>
              <p className="text-sm text-gris">{s.productor} · {pesos(s.total)} · {s.fecha}</p>
            </div>
            <Estado valor={s.estado} />
          </li>
        ))}
      </ul>
    </Layout>
  )
}
