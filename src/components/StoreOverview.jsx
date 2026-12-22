import {
  AlertTriangle,
  Boxes,
  Clock,
  MapPin,
  QrCode,
  ShoppingBag,
  UserCheck,
} from 'lucide-react'
import { STUDIO_CONFIG } from '../data/mockStores'
import { formatVisitDate, getStockStatus } from '../utils/formatters'

export default function StoreOverview({ store, draftUnitsCount, roleSwitcher }) {
  const lowStockCount = store.inventory.filter(
    (item) => getStockStatus(item.stock, item.minStock).isLow,
  ).length

  const totalUnitsInCooler = store.inventory.reduce((sum, item) => sum + item.stock, 0)

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Store & Cooler identity */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-200/80">
              <QrCode className="h-3.5 w-3.5 text-teal-600" />
              {store.coolerLabel}
            </span>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600">
              ?store={store.id}
            </span>
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600">
              {STUDIO_CONFIG.portalName}: <strong className="ml-1 font-mono text-slate-800">{store.abastecidosAccount}</strong>
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {store.name}
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {store.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              Última visita:{' '}
              <strong className="font-semibold text-slate-800">
                {formatVisitDate(store.lastVisit)}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5 text-slate-400" />
              Agente: <strong className="font-semibold text-slate-800">{store.agentName}</strong>
              <span className="text-slate-400">({store.routeCode})</span>
            </span>
          </div>
        </div>

        {/* Right: Single-line role toggle + KPIs */}
        <div className="flex flex-col gap-3 lg:w-[420px] lg:shrink-0">
          {roleSwitcher}

          <div className="grid grid-cols-3 gap-2.5">
            <div
              className={`rounded-2xl border p-3 ${
                lowStockCount > 0
                  ? 'border-amber-200/90 bg-amber-50/70'
                  : 'border-slate-200/80 bg-slate-50/70'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                <AlertTriangle
                  className={`h-3.5 w-3.5 ${
                    lowStockCount > 0 ? 'text-amber-600' : 'text-teal-600'
                  }`}
                />
                <span>Stock bajo</span>
              </div>
              <p className="mt-1 text-lg font-extrabold tabular-nums text-slate-900">
                {lowStockCount}{' '}
                <span className="text-xs font-medium text-slate-500">SKUs</span>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                <Boxes className="h-3.5 w-3.5 text-slate-500" />
                <span>En cámara</span>
              </div>
              <p className="mt-1 text-lg font-extrabold tabular-nums text-slate-900">
                {totalUnitsInCooler}{' '}
                <span className="text-xs font-medium text-slate-500">u.</span>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                <ShoppingBag className="h-3.5 w-3.5 text-teal-600" />
                <span>En pedido</span>
              </div>
              <p className="mt-1 text-lg font-extrabold tabular-nums text-slate-900">
                {draftUnitsCount}{' '}
                <span className="text-xs font-medium text-slate-500">u.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
