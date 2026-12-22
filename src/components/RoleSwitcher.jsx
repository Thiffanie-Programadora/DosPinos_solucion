import { ShoppingBasket, Truck } from 'lucide-react'

export default function RoleSwitcher({ role, onChangeRole }) {
  return (
    <div
      role="tablist"
      aria-label="Cambiar rol operativo"
      className="grid grid-cols-2 rounded-2xl border border-slate-200 bg-slate-100/90 p-1"
    >
      <button
        type="button"
        role="tab"
        aria-selected={role === 'pulpero'}
        onClick={() => onChangeRole('pulpero')}
        className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ${
          role === 'pulpero'
            ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/80'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <ShoppingBasket
          className={`h-4 w-4 shrink-0 ${
            role === 'pulpero' ? 'text-teal-600' : 'text-slate-400'
          }`}
        />
        <span className="truncate">Modo Pulpero</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={role === 'agente'}
        onClick={() => onChangeRole('agente')}
        className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ${
          role === 'agente'
            ? 'bg-slate-900 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <Truck
          className={`h-4 w-4 shrink-0 ${
            role === 'agente' ? 'text-teal-400' : 'text-slate-400'
          }`}
        />
        <span className="truncate">Modo Agente</span>
      </button>
    </div>
  )
}
