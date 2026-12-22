import { Layers, MessageCircle, RotateCcw, Store } from 'lucide-react'
import { MOCK_STORES, STUDIO_CONFIG } from '../data/mockStores'

export default function AppHeader({
  activeStoreId,
  onSelectStore,
  onResetDemo,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Thifanie Digital Studio brand mark */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-teal-400 shadow-xs">
            <Layers className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                {STUDIO_CONFIG.studioName}
              </span>
              <span className="hidden rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 sm:inline-block">
                Concepto no oficial
              </span>
            </div>
            <p className="truncate text-xs text-slate-500">
              {STUDIO_CONFIG.appName} · Solución web QR complementaria a {STUDIO_CONFIG.portalName}
            </p>
          </div>
        </div>

        {/* Store switcher + actions */}
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="relative flex min-w-0 flex-1 items-center sm:w-72 sm:flex-none">
            <Store className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <label htmlFor="store-selector" className="sr-only">
              Cambiar tienda de prueba
            </label>
            <select
              id="store-selector"
              value={activeStoreId}
              onChange={(e) => onSelectStore(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2 pr-8 pl-9 text-xs font-semibold text-slate-800 transition outline-none hover:border-slate-300 focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15"
            >
              {MOCK_STORES.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name} · #{store.coolerId}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2.5 text-[10px] text-slate-400">
              ▾
            </span>
          </div>

          <button
            type="button"
            onClick={onResetDemo}
            title="Reiniciar inventario y tickets de prueba"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden sm:inline">Reiniciar demo</span>
            <span className="sm:hidden">Reiniciar</span>
          </button>

          <a
            href={`https://wa.me/${STUDIO_CONFIG.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 md:inline-flex"
          >
            <MessageCircle className="h-3.5 w-3.5 text-teal-400" />
            <span className="tabular-nums">{STUDIO_CONFIG.whatsappDisplay}</span>
          </a>
        </div>
      </div>
    </header>
  )
}
