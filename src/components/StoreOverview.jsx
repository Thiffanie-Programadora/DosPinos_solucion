import { AlertTriangle, Clock, MapPin, ShieldCheck, Snowflake, UserCheck } from 'lucide-react'
import { formatVisitDate, getStockStatus } from '../utils/formatters'

export default function StoreOverview({ store, draftUnitsCount }) {
  const lowStockCount = store.inventory.filter(
    (item) => getStockStatus(item.stock, item.minStock).isLow,
  ).length

  const totalUnitsInCooler = store.inventory.reduce((sum, item) => sum + item.stock, 0)

  return (
    <section className="mx-3.5 mt-3 overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-800 p-4 text-white shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-50 backdrop-blur-xs">
            <Snowflake className="h-3.5 w-3.5 text-emerald-200" />
            <span>{store.coolerLabel}</span>
            <span className="text-emerald-300">·</span>
            <span>QR activo</span>
          </div>
          <h2 className="mt-2 truncate text-lg font-bold tracking-tight text-white">
            {store.name}
          </h2>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-emerald-100/90">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-200" />
            <span className="truncate">{store.location}</span>
          </p>
        </div>

        <span className="shrink-0 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-right text-[10px] font-medium leading-tight text-emerald-50">
          <span className="block text-emerald-200">Abastecidos</span>
          <span className="font-mono font-semibold">{store.abastecidosAccount}</span>
        </span>
      </div>

      {/* Last visit metadata */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-emerald-950/35 px-3 py-2 text-[11px] text-emerald-100">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-emerald-300" />
          Última visita: <strong className="font-semibold text-white">{formatVisitDate(store.lastVisit)}</strong>
        </span>
        <span className="inline-flex items-center gap-1">
          <UserCheck className="h-3.5 w-3.5 text-emerald-300" />
          Agente: <strong className="font-semibold text-white">{store.agentName}</strong>
        </span>
      </div>

      {/* KPI Strip */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div
          className={`rounded-xl px-2.5 py-2 ${
            lowStockCount > 0
              ? 'bg-amber-400/20 ring-1 ring-amber-300/40'
              : 'bg-white/10 ring-1 ring-white/15'
          }`}
        >
          <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-100">
            <AlertTriangle
              className={`h-3 w-3 ${lowStockCount > 0 ? 'text-amber-300' : 'text-emerald-200'}`}
            />
            <span>Stock bajo</span>
          </div>
          <p className="mt-0.5 text-base font-bold tabular-nums text-white">
            {lowStockCount} <span className="text-[11px] font-normal text-emerald-100">SKUs</span>
          </p>
        </div>

        <div className="rounded-xl bg-white/10 px-2.5 py-2 ring-1 ring-white/15">
          <div className="text-[10px] font-medium text-emerald-100">En cámara</div>
          <p className="mt-0.5 text-base font-bold tabular-nums text-white">
            {totalUnitsInCooler} <span className="text-[11px] font-normal text-emerald-100">u.</span>
          </p>
        </div>

        <div className="rounded-xl bg-white/10 px-2.5 py-2 ring-1 ring-white/15">
          <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-100">
            <ShieldCheck className="h-3 w-3 text-emerald-200" />
            <span>Por pedir</span>
          </div>
          <p className="mt-0.5 text-base font-bold tabular-nums text-white">
            {draftUnitsCount} <span className="text-[11px] font-normal text-emerald-100">u.</span>
          </p>
        </div>
      </div>
    </section>
  )
}
