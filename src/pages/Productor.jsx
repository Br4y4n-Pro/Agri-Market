import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import Icono from '../components/Icono'
import { Estado, Estadistica, Miniatura, Campo, Confirmacion } from '../components/Ui'
import { categorias, pesos } from '../data/datos'
import { useProductos } from '../hooks/useProductos'
import { useSolicitudesRecibidas, resumirSolicitudes } from '../hooks/useSolicitudesRecibidas'

const botonPublicar = <Link to="/productor/publicar" className="btn-primario self-start">Publicar producto</Link>

function TablaSolicitudes({ filas, onResponder }) {
  if (filas.length === 0) return <p className="tarjeta text-center text-sm text-gris">Todavía no te han llegado solicitudes.</p>
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
      <ul className="divide-y divide-black/5">
        {filas.map((s) => (
          <li key={s.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{s.comprador}</p>
              <p className="text-sm text-gris">{s.producto} · {s.cantidad} kg · {pesos(s.total)}</p>
              <p className="text-xs text-gris">{s.fecha}</p>
            </div>
            <div className="flex items-center gap-2">
              <Estado valor={s.estado} />
              {onResponder && s.estado === 'Nueva' && (
                <>
                  <button onClick={() => onResponder(s.id, 'Aceptada')} className="btn-primario px-4 py-2 text-sm" aria-label={`Aceptar solicitud de ${s.comprador}`}>Aceptar</button>
                  <button onClick={() => onResponder(s.id, 'Rechazada')} className="btn-secundario px-4 py-2 text-sm" aria-label={`Rechazar solicitud de ${s.comprador}`}>Rechazar</button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function PanelProductor() {
  const { productos } = useProductos()
  const { solicitudes } = useSolicitudesRecibidas()
  const r = resumirSolicitudes(solicitudes)
  const porAgotarse = productos.filter((p) => p.disponible < 10).length
  return (
    <Layout rol="productor" titulo="Panel del productor" descripcion="Así va tu finca hoy." accion={botonPublicar}>
      <section className="flex flex-col gap-4 overflow-hidden rounded-2xl bg-banner p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-activo">Tu finca</p>
          <p className="mt-1 text-h1">Finca La Esperanza</p>
          <p className="text-sm text-white/85">Zipaquirá, Cundinamarca · Doña Rosa</p>
        </div>
        <span className="text-activo"><Icono nombre="productor" className="h-14 w-14" /></span>
      </section>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Estadistica titulo="Productos publicados" valor={productos.length} nota={`${porAgotarse} por agotarse`} icono="productos" />
        <Estadistica titulo="Solicitudes nuevas" valor={r.nuevas} nota={r.nuevas ? 'Responde pronto' : 'Estás al día'} icono="solicitudes" />
        <Estadistica titulo="Aceptadas" valor={r.aceptadas} nota="Pedidos confirmados" icono="aceptada" />
        <Estadistica titulo="Total vendido" valor={pesos(r.vendido)} nota="Solicitudes aceptadas" icono="dinero" />
      </div>
      <div className="mt-8 mb-3 flex items-center justify-between">
        <h2 className="text-h2">Solicitudes recientes</h2>
        <Link to="/productor/solicitudes" className="text-sm font-semibold text-primario">Ver todas las solicitudes</Link>
      </div>
      <TablaSolicitudes filas={solicitudes.slice(0, 3)} />
    </Layout>
  )
}

export function validarProducto({ nombre, categoria, precio, disponible }) {
  const errores = {}
  if (nombre.trim().length < 3) errores.nombre = 'Escribe el nombre del producto (mínimo 3 letras).'
  if (!categoria) errores.categoria = 'Elige una categoría.'
  if (!(precio > 0)) errores.precio = 'El precio debe ser mayor que 0.'
  if (!Number.isInteger(disponible) || disponible < 1) errores.disponible = 'La cantidad debe ser un número entero de al menos 1 kg.'
  return errores
}

export function PublicarProducto() {
  const navegar = useNavigate()
  const { publicar } = useProductos()
  const [errores, setErrores] = useState({})

  const enviar = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const datos = {
      nombre: f.get('producto').trim(),
      categoria: f.get('categoria') || '',
      precio: Number(f.get('precio')),
      disponible: Number(f.get('cantidad')),
      descripcion: f.get('descripcion').trim(),
    }
    const encontrados = validarProducto(datos)
    setErrores(encontrados)
    if (Object.keys(encontrados).length) return
    const nuevo = publicar(datos)
    navegar('/productor/publicado', { state: { producto: nuevo } })
  }

  const error = (campo) => errores[campo] && <p id={`error-${campo}`} role="alert" className="mt-1 text-xs text-error">{errores[campo]}</p>

  return (
    <Layout rol="productor" titulo="Publicar producto" descripcion="Cuéntale a los compradores qué cosechaste.">
      <form noValidate className="tarjeta grid gap-5 md:grid-cols-2" onSubmit={enviar}>
        <div className="md:col-span-2">
          <span className="etiqueta">Foto del producto</span>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-primario/40 bg-crema p-8 text-center text-sm text-gris">
            <Icono nombre="camara" className="h-8 w-8 text-primario" />
            Toca para tomar o subir una foto
            <input type="file" accept="image/*" className="sr-only" />
          </label>
        </div>
        <div>
          <Campo id="producto" name="producto" etiqueta="Nombre del producto" placeholder="Papa criolla" required aria-invalid={!!errores.nombre} aria-describedby="error-nombre" />
          {error('nombre')}
        </div>
        <fieldset aria-invalid={!!errores.categoria}>
          <legend className="etiqueta">Categoría</legend>
          <div className="grid grid-cols-2 gap-2">
            {categorias.map((c) => (
              <label key={c.nombre} className="flex cursor-pointer items-center gap-2 rounded-lg border border-black/10 px-3 py-2 text-sm has-[:checked]:border-primario has-[:checked]:bg-primario-claro has-[:checked]:font-semibold">
                <input type="radio" name="categoria" value={c.nombre} required className="accent-primario" />
                <Icono nombre={c.icono} className="h-4 w-4 text-primario" />{c.nombre}
              </label>
            ))}
          </div>
          {error('categoria')}
        </fieldset>
        <div>
          <Campo id="precio" name="precio" etiqueta="Precio por kilo (COP)" type="number" min="0" placeholder="3000" required aria-invalid={!!errores.precio} aria-describedby="error-precio" />
          {error('precio')}
        </div>
        <div>
          <Campo id="cantidad" name="cantidad" etiqueta="Cantidad disponible (kg)" type="number" min="1" placeholder="20" required aria-invalid={!!errores.disponible} aria-describedby="error-disponible" />
          {error('disponible')}
        </div>
        <div className="md:col-span-2">
          <label htmlFor="descripcion" className="etiqueta">Descripción (opcional)</label>
          <textarea id="descripcion" name="descripcion" rows="3" className="campo" placeholder="Cosechada esta semana, lavada y seleccionada." />
        </div>
        <div className="flex justify-end md:col-span-2">
          <button className="btn-primario w-full sm:w-auto">Publicar ahora</button>
        </div>
      </form>
    </Layout>
  )
}

export function ProductoPublicado() {
  const { state } = useLocation()
  const { productos } = useProductos()
  const p = state?.producto || productos[0]
  return (
    <Layout rol="productor" titulo="Producto publicado" activo="/productor/publicar">
      <Confirmacion titulo="Tu producto fue publicado" texto="Los compradores ya lo pueden ver en el catálogo.">
        {p && (
          <div className="mt-6 flex w-full max-w-md items-center gap-4 rounded-xl bg-crema p-4 text-left">
            <Miniatura icono={p.icono} imagen={p.imagen} alt={p.nombre} />
            <div>
              <p className="font-semibold">{p.nombre}, {p.disponible} kg</p>
              <p className="text-sm text-gris">{p.categoria} · {pesos(p.precio)} / kg</p>
            </div>
          </div>
        )}
        <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link to="/productor/productos" className="btn-primario">Ver mis productos</Link>
          <Link to="/productor" className="btn-secundario">Volver al inicio</Link>
        </div>
      </Confirmacion>
    </Layout>
  )
}

function EditarProducto({ producto, onGuardar, onCancelar }) {
  const [precio, setPrecio] = useState(producto.precio)
  const [disponible, setDisponible] = useState(producto.disponible)
  const valido = Number(precio) > 0 && Number(disponible) >= 0 && Number.isInteger(Number(disponible))
  const guardar = (e) => {
    e.preventDefault()
    if (valido) onGuardar({ precio: Number(precio), disponible: Number(disponible) })
  }
  return (
    <form className="mt-4 grid gap-3" onSubmit={guardar}>
      <Campo id={`precio-${producto.id}`} etiqueta="Precio por kilo" type="number" min="1" value={precio} onChange={(e) => setPrecio(e.target.value)} />
      <Campo id={`disponible-${producto.id}`} etiqueta="Kilos disponibles" type="number" min="0" value={disponible} onChange={(e) => setDisponible(e.target.value)} />
      {!valido && <p role="alert" className="text-xs text-error">Revisa el precio y la cantidad.</p>}
      <div className="flex gap-2">
        <button disabled={!valido} className="btn-primario flex-1 px-3 py-2 text-sm">Guardar</button>
        <button type="button" onClick={onCancelar} className="btn-secundario flex-1 px-3 py-2 text-sm">Cancelar</button>
      </div>
    </form>
  )
}

export function MisProductos() {
  const { productos, editar, retirar } = useProductos()
  const [editando, setEditando] = useState(null)
  return (
    <Layout rol="productor" titulo="Mis productos" descripcion="Edita el precio o la cantidad, o retira lo que ya vendiste." accion={botonPublicar}>
      {productos.length === 0 && <p className="tarjeta text-center text-sm text-gris">No tienes productos publicados. Usa «Publicar producto» para subir tu cosecha.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {productos.map((p) => (
          <article key={p.id} className="tarjeta flex flex-col">
            <div className="flex items-center gap-3">
              <Miniatura icono={p.icono} imagen={p.imagen} alt={p.nombre} />
              <div>
                <h2 className="text-h3">{p.nombre}</h2>
                <p className="text-sm text-gris">{p.categoria}</p>
              </div>
            </div>
            {editando === p.id ? (
              <EditarProducto producto={p} onCancelar={() => setEditando(null)} onGuardar={(cambios) => { editar(p.id, cambios); setEditando(null) }} />
            ) : (
              <>
                <p className="mt-4 font-semibold">{pesos(p.precio)} / kg</p>
                <p className="text-sm text-gris">Disponible: {p.disponible} kg</p>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => setEditando(p.id)} className="btn-secundario flex-1 px-3 py-2 text-sm" aria-label={`Editar ${p.nombre}`}>Editar</button>
                  <button onClick={() => retirar(p.id)} className="btn flex-1 border-2 border-error px-3 py-2 text-sm text-error hover:bg-red-50" aria-label={`Retirar ${p.nombre}`}>Retirar</button>
                </div>
              </>
            )}
          </article>
        ))}
      </div>
    </Layout>
  )
}

export function SolicitudesRecibidas() {
  const { solicitudes, responder } = useSolicitudesRecibidas()
  return (
    <Layout rol="productor" titulo="Solicitudes recibidas" descripcion="Acepta o rechaza los pedidos que te llegan.">
      <TablaSolicitudes filas={solicitudes} onResponder={responder} />
    </Layout>
  )
}

export function ResumenVentas() {
  const { solicitudes } = useSolicitudesRecibidas()
  const r = resumirSolicitudes(solicitudes)
  const max = r.masPedidos[0]?.[1] || 1
  const porcentaje = r.total ? Math.round((r.aceptadas / r.total) * 100) : 0
  return (
    <Layout rol="productor" titulo="Resumen de ventas" descripcion="Lo que has vendido y lo que más te piden.">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Estadistica titulo="Solicitudes recibidas" valor={r.total} nota={`${r.nuevas} sin responder`} icono="solicitudes" />
        <Estadistica titulo="Aceptadas" valor={r.aceptadas} nota={`${porcentaje} % del total`} icono="aceptada" />
        <Estadistica titulo="Rechazadas" valor={r.rechazadas} nota="Pedidos que no aceptaste" icono="rechazada" />
        <Estadistica titulo="Total vendido" valor={pesos(r.vendido)} nota="Solicitudes aceptadas" icono="dinero" />
      </div>
      <section className="tarjeta mt-6">
        <h2 className="text-h2">Lo que más te piden</h2>
        <ul className="mt-4 space-y-3">
          {r.masPedidos.length === 0 && <li className="text-sm text-gris">Aún no hay solicitudes.</li>}
          {r.masPedidos.map(([nombre, n]) => (
            <li key={nombre}>
              <div className="flex justify-between text-sm"><span>{nombre}</span><span className="font-semibold">{n} {n === 1 ? 'solicitud' : 'solicitudes'}</span></div>
              <div className="mt-1 h-3 rounded-full bg-crema"><div className="h-3 rounded-full bg-primario" style={{ width: `${(n / max) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      </section>
    </Layout>
  )
}
