import { QrCode, RotateCcw, Store } from 'lucide-react'
import { MOCK_STORES, STUDIO_CONFIG } from '../data/mockStores'
import DosPinosLogo from './DosPinosLogo'

export default function AppHeader({
  activeStore,
  activeStoreId,
  onSelectStore,
  onResetInventory,
  onOpenQrModal,
}) {
  return (
    <header className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-white to-slate-50/70 print:hidden">
      {/* Top operational utility bar */}
      <div className="border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <DosPinosLogo className="h-6 w-6 shrink-0" />
            <span className="font-semibold text-slate-800">
              Sistema de Cámara Fría QR
            </span>
            <span className="hidden font-mono text-[11px] text-slate-400 sm:inline">
              · #{activeStore.coolerId}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center">
              <Store className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <label htmlFor="store-selector" className="sr-only">
                Cambiar punto de venta
              </label>
              <select
                id="store-selector"
                value={activeStoreId}
                onChange={(e) => onSelectStore(e.target.value)}
                className="appearance-none rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-7 pl-8 text-xs font-semibold text-slate-700 transition outline-none hover:border-slate-300 focus:border-[#0F4C81] focus:bg-white"
              >
                {MOCK_STORES.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.name} (#{store.coolerId})
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-2 text-[10px] text-slate-400">
                ▾
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOpenQrModal('pulpero')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#16467A] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#113761] active:scale-[0.98]"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>QR Cámara</span>
            </button>

            <button
              type="button"
              onClick={onResetInventory}
              title="Restablecer inventario inicial del punto de venta"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden sm:inline">Restablecer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Centered business hero */}
      <div className="mx-auto max-w-5xl px-4 pt-7 pb-6 text-center sm:px-6 sm:pt-9 sm:pb-8">
        <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#16655B] to-[#13914B] px-4 py-1 text-xs font-bold tracking-wider text-white shadow-sm">
          {STUDIO_CONFIG.conceptBadge}
        </span>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <DosPinosLogo className="h-12 w-12 shrink-0 drop-shadow-xs sm:h-14 sm:w-14" />
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            <span className="text-[#16467A]">{STUDIO_CONFIG.brandPrefix}</span>
            <span className="mx-2 text-slate-900">·</span>
            <span className="text-slate-900">{activeStore.shortTitle}</span>
          </h1>
        </div>

        <p className="mt-2.5 text-base font-medium text-slate-600 sm:text-xl">
          {STUDIO_CONFIG.subtitle}
        </p>

        <div className="mt-3.5 inline-flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs text-slate-600 shadow-2xs sm:text-sm">
            Diseño por{' '}
            <strong className="ml-1 font-bold text-slate-900">
              {STUDIO_CONFIG.studioName}
            </strong>
          </span>
          <span className="inline-flex items-center rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
            Complemento QR · Portal {STUDIO_CONFIG.portalName}
          </span>
        </div>
      </div>
    </header>
  )
}
