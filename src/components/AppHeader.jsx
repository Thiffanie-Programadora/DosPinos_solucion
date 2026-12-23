import {
  AlertTriangle,
  Clock,
  QrCode,
  RotateCcw,
  ShoppingBag,
  Store,
} from 'lucide-react'
import { MOCK_STORES, STUDIO_CONFIG } from '../data/mockStores'
import { formatColones, formatRelativeVisit } from '../utils/formatters'
import DosPinosLogo from './DosPinosLogo'

export default function AppHeader({
  activeStore,
  activeStoreId,
  lowStockCount,
  totalUnits,
  estimatedTotal,
  onSelectStore,
  onResetInventory,
  onOpenQrModal,
  onQuickFilterLowStock,
}) {
  return (
    <header className="relative border-b border-slate-200/80 bg-white print:hidden">
      {/* Subtle ambient studio-grade accent line */}
      <div className="h-1 w-full bg-gradient-to-r from-[#16467A] via-[#0F766E] to-[#0F9D58]" />

      {/* Top sticky-style navigation bar */}
      <div className="border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <DosPinosLogo className="h-7 w-7 shrink-0" />
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-xs font-extrabold tracking-tight text-slate-900 sm:text-sm">
                Sistema de Cámara Fría QR
              </span>
              <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-200/80 md:inline-block">
                {STUDIO_CONFIG.conceptBadge}
              </span>
            </div>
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
                className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-7 pl-8 text-xs font-semibold text-slate-800 transition outline-none hover:border-slate-300 focus:border-[#16467A] focus:bg-white"
              >
                {MOCK_STORES.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.name} (#{store.coolerId})
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-2.5 text-[10px] text-slate-400">
                ▾
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOpenQrModal('pulpero')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#16467A] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#113761] active:scale-[0.98]"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>QR Cámara</span>
            </button>

            <button
              type="button"
              onClick={onResetInventory}
              title="Restablecer inventario inicial del punto de venta"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-[0.98]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Restablecer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Compact executive hero with live KPI cards */}
      <div className="bg-[radial-gradient(ellipse_at_top_left,_rgba(15,157,88,0.06),_transparent_50%),radial-gradient(ellipse_at_top_right,_rgba(22,70,122,0.06),_transparent_50%)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-6">
          {/* Left: Brand + Store Identity */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#16655B] to-[#0F9D58] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white">
                {STUDIO_CONFIG.conceptBadge}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {activeStore.coolerLabel} · {activeStore.routeCode}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-3">
              <DosPinosLogo className="h-11 w-11 shrink-0 drop-shadow-xs sm:h-12 sm:w-12" />
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-extrabold tracking-tight sm:text-3xl">
                  <span className="text-[#16467A]">{STUDIO_CONFIG.brandPrefix}</span>
                  <span className="mx-1.5 text-slate-400">·</span>
                  <span className="text-slate-900">{activeStore.shortTitle}</span>
                </h1>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">
                    {STUDIO_CONFIG.subtitle}
                  </span>
                  <span>·</span>
                  <span>
                    Diseño por{' '}
                    <strong className="font-semibold text-slate-800">
                      {STUDIO_CONFIG.studioName}
                    </strong>
                  </span>
                  <span className="hidden sm:inline">·</span>
                  <span className="hidden sm:inline">
                    Complemento Portal {STUDIO_CONFIG.portalName} ({activeStore.abastecidosAccount})
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Right: 3 Compact Live KPI Tiles */}
          <div className="grid grid-cols-3 gap-2.5 lg:w-[460px] lg:shrink-0">
            <button
              type="button"
              onClick={onQuickFilterLowStock}
              className={`group rounded-2xl border p-3 text-left transition ${
                lowStockCount > 0
                  ? 'border-amber-200/90 bg-amber-50/70 hover:border-amber-300 hover:bg-amber-50'
                  : 'border-emerald-200/80 bg-emerald-50/60 hover:border-emerald-300'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <AlertTriangle
                  className={`h-3.5 w-3.5 shrink-0 ${
                    lowStockCount > 0 ? 'text-amber-600' : 'text-emerald-600'
                  }`}
                />
                <span className="truncate">Stock bajo</span>
              </div>
              <p className="mt-1 text-lg font-extrabold leading-none text-slate-900 tabular-nums">
                {lowStockCount}{' '}
                <span className="text-[11px] font-semibold text-slate-500">prod.</span>
              </p>
              <p className="mt-1 truncate text-[10px] font-semibold text-amber-800 group-hover:underline">
                {lowStockCount > 0 ? 'Ver faltantes →' : 'Todo en orden'}
              </p>
            </button>

            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span className="truncate">Pedido actual</span>
              </div>
              <p className="mt-1 text-lg font-extrabold leading-none text-slate-900 tabular-nums">
                {totalUnits}{' '}
                <span className="text-[11px] font-semibold text-slate-500">uds</span>
              </p>
              <p className="mt-1 truncate text-[10px] font-bold text-emerald-700 tabular-nums">
                {formatColones(estimatedTotal)} est.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#16467A]" />
                <span className="truncate">Última visita</span>
              </div>
              <p className="mt-1 truncate text-sm font-extrabold leading-tight text-slate-900">
                {formatRelativeVisit(activeStore.lastVisit)}
              </p>
              <p className="mt-1 truncate text-[10px] font-medium text-slate-500">
                {activeStore.agentName}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
