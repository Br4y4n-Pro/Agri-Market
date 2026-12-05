const PREFIJO = 'agrimarket:'

export function leer(clave, valorInicial) {
  try {
    const texto = localStorage.getItem(PREFIJO + clave)
    return texto === null ? valorInicial : JSON.parse(texto)
  } catch {
    return valorInicial
  }
}

export function guardar(clave, valor) {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor))
  } catch {
  }
}

export function borrarTodo() {
  Object.keys(localStorage)
    .filter((clave) => clave.startsWith(PREFIJO))
    .forEach((clave) => localStorage.removeItem(clave))
}
