import {
  Apple, ArrowLeft, BarChart3, Camera, Carrot, CircleCheck, CircleX, ClipboardList, House, LayoutGrid,
  LeafyGreen, Package, PlusCircle, Search, ShoppingBasket, ShoppingCart, Sprout, Tractor, Wallet, Wheat,
} from 'lucide-react'

const iconos = {
  inicio: House,
  productos: Package,
  publicar: PlusCircle,
  solicitudes: ClipboardList,
  resumen: BarChart3,
  catalogo: ShoppingCart,
  categorias: LayoutGrid,
  aceptada: CircleCheck,
  rechazada: CircleX,
  dinero: Wallet,
  camara: Camera,
  buscar: Search,
  volver: ArrowLeft,
  productor: Tractor,
  campo: Sprout,
  frutas: Apple,
  hortalizas: LeafyGreen,
  tuberculos: Carrot,
  granos: Wheat,
  canasta: ShoppingBasket,
}

export default function Icono({ nombre, className = 'h-5 w-5' }) {
  const Componente = iconos[nombre] || ShoppingBasket
  return <Componente className={className} aria-hidden="true" strokeWidth={2} />
}
