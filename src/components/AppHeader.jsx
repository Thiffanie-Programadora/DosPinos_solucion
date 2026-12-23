import {
  AlertTriangle,
  ArrowRight,
  Clock,
  MapPin,
  QrCode,
  RotateCcw,
  ShoppingBag,
  Snowflake,
  Sparkles,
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
    <header className="print:hidden">
      {/* Crisp sticky-feel top utility navbar */}
      <div className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <DosPinosLogo className="h-7 w-7 shrink-0" />
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-xs font-extrabold tracking-tight text-slate-900 sm:text-sm">
                Sistema de Cámara Fría QR
              </span>
              <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-500 sm:inline-block">
                #{activeStore.coolerId}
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

      {/* Signature executive hero card */}
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#0B2A4A] via-[#10446C] to-[#0B6E4F] p-5 text-white shadow-[0_20px_50px_-22px_rgba(11,42,74,0.55)] sm:p-6 lg:p-7">
          {/* Ambient luminous light glows & subtle grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-sky-400/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
              backgroundSize: '20px 20px',
            }}
          />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Left: Framed Dos Pinos logo + crisp editorial typography + frosted pills */}
            <div className="flex min-w-0 items-start gap-4 sm:items-center">
              <div className="relative shrink-0">
                <div className="absolute -inset-1 rounded-full bg-emerald-400/30 blur-md" />
                <div className="relative rounded-full bg-white p-1 shadow-lg ring-2 ring-white/40">
                  <DosPinosLogo className="h-12 w-12 sm:h-14 sm:w-14" />
                </div>
              </div>

              <div className="min-w-0">
                {/* Top status pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-100 ring-1 ring-emerald-300/40 backdrop-blur-xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                    {STUDIO_CONFIG.conceptBadge}
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-100 ring-1 ring-white/15 backdrop-blur-xs">
                    <Snowflake className="h-3 w-3 text-sky-200" />
                    {activeStore.coolerLabel}
                  </span>

                  <span className="hidden items-center gap-1 text-[11px] font-medium text-sky-100/80 sm:inline-flex">
                    <MapPin className="h-3 w-3 text-emerald-300" />
                    {activeStore.routeCode}
                  </span>
                </div>

                {/* Display heading */}
                <h1 className="mt-2 flex flex-wrap items-baseline gap-x-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-[2.1rem]">
                  <span className="text-white">{STUDIO_CONFIG.brandPrefix}</span>
                  <span className="font-light text-emerald-300/70">/</span>
                  <span className="bg-gradient-to-r from-emerald-200 via-teal-100 to-white bg-clip-text text-transparent">
                    {activeStore.name}
                  </span>
                </h1>

                {/* Clean frosted subtitle chips */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="inline-flex items-center rounded-lg bg-white/12 px-2.5 py-1 font-semibold text-white ring-1 ring-white/15 backdrop-blur-xs">
                    {STUDIO_CONFIG.subtitle}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-sky-100 ring-1 ring-white/10 backdrop-blur-xs">
                    <Sparkles className="h-3 w-3 text-emerald-300" />
                    Diseño por{' '}
                    <strong className="font-bold text-white">
                      {STUDIO_CONFIG.studioName}
                    </strong>
                  </span>
                  <span className="hidden items-center rounded-lg bg-slate-950/25 px-2.5 py-1 text-sky-100/90 ring-1 ring-white/10 md:inline-flex">
                    Complemento {STUDIO_CONFIG.portalName} ·{' '}
                    <span className="ml-1 font-mono font-semibold text-emerald-200">
                      {activeStore.abastecidosAccount}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right: 3 Unified Glassmorphic KPI Cards */}
            <div className="grid grid-cols-3 gap-2.5 lg:w-[430px] lg:shrink-0">
              <button
                type="button"
                onClick={onQuickFilterLowStock}
                className="group rounded-2xl border border-amber-300/30 bg-white/10 p-3 text-left backdrop-blur-md transition hover:border-amber-300/60 hover:bg-white/15"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Stock bajo</span>
                </div>
                <p className="mt-1.5 text-xl font-extrabold leading-none text-white tabular-nums">
                  {lowStockCount}
                  <span className="ml-1 text-[11px] font-medium text-sky-100/80">
                    prod.
                  </span>
                </p>
                <p className="mt-1.5 inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-200 group-hover:translate-x-0.5 transition">
                  <span>{lowStockCount > 0 ? 'Ver faltantes' : 'Todo OK'}</span>
                  {lowStockCount > 0 && <ArrowRight className="h-2.5 w-2.5" />}
                </p>
              </button>

              <div className="rounded-2xl border border-emerald-300/30 bg-white/10 p-3 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200">
                  <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Pedido</span>
                </div>
                <p className="mt-1.5 text-xl font-extrabold leading-none text-white tabular-nums">
                  {totalUnits}
                  <span className="ml-1 text-[11px] font-medium text-sky-100/80">
                    uds
                  </span>
                </p>
                <p className="mt-1.5 truncate text-[10px] font-bold text-emerald-200 tabular-nums">
                  {formatColones(estimatedTotal)} est.
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-200">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Visita</span>
                </div>
                <p className="mt-1.5 truncate text-sm font-extrabold leading-tight text-white">
                  {formatRelativeVisit(activeStore.lastVisit)}
                </p>
                <p className="mt-1.5 truncate text-[10px] font-medium text-sky-100/80">
                  {activeStore.agentName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
