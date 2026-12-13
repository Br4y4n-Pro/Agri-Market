import { useAlmacenamiento } from './useAlmacenamiento'

export const usuariosDePrueba = [
  { nombre: 'Doña Rosa', correo: 'productor@agrimarket.co', clave: 'agri2026', rol: 'productor', celular: '3001234567', finca: 'Finca La Esperanza', municipio: 'Zipaquirá' },
  { nombre: 'Tatiana Gómez', correo: 'comprador@agrimarket.co', clave: 'agri2026', rol: 'consumidor', celular: '3109876543' },
]

const correoValido = (correo) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)

export function validarIngreso({ correo, clave }) {
  const errores = {}
  if (!correoValido(correo)) errores.correo = 'Escribe un correo válido, por ejemplo nombre@correo.com.'
  if (!clave) errores.clave = 'Escribe tu contraseña.'
  return errores
}

export function validarRegistro(datos, usuarios) {
  const errores = {}
  if (datos.nombre.trim().length < 3) errores.nombre = 'Escribe tu nombre completo.'
  if (!correoValido(datos.correo)) errores.correo = 'Escribe un correo válido, por ejemplo nombre@correo.com.'
  else if (usuarios.some((u) => u.correo === datos.correo)) errores.correo = 'Ya hay una cuenta con ese correo.'
  if (!/^3\d{9}$/.test(datos.celular.replace(/\s/g, ''))) errores.celular = 'El celular debe tener 10 números y empezar por 3.'
  if (datos.rol === 'productor') {
    if (!datos.finca.trim()) errores.finca = 'Escribe el nombre de la finca.'
    if (!datos.municipio.trim()) errores.municipio = 'Escribe el municipio.'
  }
  if (datos.clave.length < 8) errores.clave = 'La contraseña debe tener mínimo 8 caracteres.'
  return errores
}

export function useSesion() {
  const [usuarios, setUsuarios] = useAlmacenamiento('usuarios', usuariosDePrueba)
  const [sesion, setSesion] = useAlmacenamiento('sesion', null)

  const ingresar = (correo, clave) => {
    const usuario = usuarios.find((u) => u.correo === correo.trim().toLowerCase() && u.clave === clave)
    if (!usuario) return null
    const datos = { nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol }
    setSesion(datos)
    return datos
  }

  const registrar = (usuario) => {
    setUsuarios((lista) => [...lista, usuario])
    const datos = { nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol }
    setSesion(datos)
    return datos
  }

  const salir = () => setSesion(null)

  return { usuarios, sesion, ingresar, registrar, salir }
}
