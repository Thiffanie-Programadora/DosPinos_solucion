import { QrCode, RotateCcw, Store } from 'lucide-react'
import { MOCK_STORES, STUDIO_CONFIG } from '../data/mockStores'

export default function AppHeader({
  activeStoreId,
  onSelectStore,
  onResetDemo,
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-emerald-100 bg-white/95 backdrop-blur">
      {/* Unofficial concept top bar */}
      <div className="flex items-center justify-between gap-2 bg-emerald-950 px-3.5 py-1.5 text-[11px] font-medium text-emerald-100">
        <span className="truncate">{STUDIO_CONFIG.disclaimer}</span>
        <span className="shrink-0 rounded-full bg-emerald-900/90 px-2 py-0.5 text-[10px] text-emerald-200 tabular-nums">
          WA {STUDIO_CONFIG.whatsappDisplay}
        </span>
      </div>

      {/* Main navigation bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
            <QrCode className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold tracking-tight text-slate-900">
              {STUDIO_CONFIG.appName}
            </h1>
            <p className="truncate text-[11px] text-emerald-700 font-medium">
              Complemento QR · Portal {STUDIO_CONFIG.portalName}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetDemo}
          title="Reiniciar inventario y tickets de prueba"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 active:scale-[0.98]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reiniciar</span>
        </button>
      </div>

      {/* Store switcher row (mirrors ?store= query param) */}
      <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/80 px-3.5 py-2">
        <Store className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
        <label htmlFor="store-selector" className="sr-only">
          Cambiar pulpería de prueba
        </label>
        <select
          id="store-selector"
          value={activeStoreId}
          onChange={(e) => onSelectStore(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
        >
          {MOCK_STORES.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name} ({store.coolerLabel})
            </option>
          ))}
        </select>
        <span className="hidden rounded-md bg-emerald-100/80 px-2 py-1 font-mono text-[10px] font-medium text-emerald-800 sm:inline-block">
          ?store={activeStoreId}
        </span>
      </div>
    </header>
  )
}
