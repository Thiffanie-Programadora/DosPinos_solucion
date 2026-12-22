import { AlertTriangle, CheckCircle2, ClipboardCheck, Sparkles, Trees } from 'lucide-react'
import { formatRelativeVisit, getStockStatus } from '../utils/formatters'
import ProductCard from './ProductCard'

export default function CoolerPanel({
  store,
  role,
  onChangeRole,
  totalUnits,
  onChangeOrderQty,
  onChangeLiveStock,
  onSuggestMissing,
  onRecordVisit,
  onRequestSendTicket,
}) {
  const lowStockCount = store.inventory.filter(
    (item) => getStockStatus(item.stock, item.minStock).isLow,
  ).length

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-slate-200/90 bg-white p-5 shadow-[0_18px_50px_-20px_rgba(15,23,42,0.16)] sm:p-6">
      {/* Cooler emblem + title */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0F9D58] to-[#0B7A43] text-white shadow-sm ring-4 ring-emerald-50">
          <Trees className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-extrabold uppercase leading-tight tracking-tight text-slate-900 sm:text-lg">
            {store.coolerLabel} · {store.name}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Última visita:{' '}
            <strong className="font-semibold text-slate-700">
              {formatRelativeVisit(store.lastVisit)}
            </strong>{' '}
            · Agente {store.agentName}
          </p>
        </div>
      </div>

      {/* Single-line dual role segmented toggle (blue-to-green gradient active state) */}
      <div
        role="tablist"
        aria-label="Seleccionar rol"
        className="mt-4 grid grid-cols-2 rounded-xl bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={role === 'pulpero'}
          onClick={() => onChangeRole('pulpero')}
          className={`rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
            role === 'pulpero'
              ? 'bg-gradient-to-r from-[#164E87] to-[#0F9D58] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Pulpero
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={role === 'agente'}
          onClick={() => onChangeRole('agente')}
          className={`rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
            role === 'agente'
              ? 'bg-gradient-to-r from-[#164E87] to-[#0F9D58] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Agente
        </button>
      </div>

      {/* Alert / mode status banner */}
      {role === 'pulpero' ? (
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
            lowStockCount > 0
              ? 'border-amber-200/80 bg-amber-50/90 text-amber-900'
              : 'border-emerald-200/80 bg-emerald-50/90 text-emerald-800'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {lowStockCount > 0 ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
            {lowStockCount > 0
              ? `${lowStockCount} ${
                  lowStockCount === 1
                    ? 'producto con stock bajo'
                    : 'productos con stock bajo'
                }`
              : 'Todos los productos con stock óptimo'}
          </span>

          {lowStockCount > 0 && (
            <button
              type="button"
              onClick={onSuggestMissing}
              className="inline-flex items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-bold text-amber-900 ring-1 ring-amber-300/70 transition hover:bg-white"
            >
              <Sparkles className="h-3 w-3 text-amber-600" />
              Sugerir faltantes
            </button>
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200/80 bg-sky-50/80 px-3.5 py-2.5 text-xs text-slate-700">
          <span className="font-medium">
            Modo Agente: ajusta el stock real (guardado en <strong>localStorage</strong>).
          </span>
          <button
            type="button"
            onClick={onRecordVisit}
            className="inline-flex items-center gap-1 rounded-lg bg-[#16467A] px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-[#113761]"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Registrar visita hoy
          </button>
        </div>
      )}

      {/* Product rows */}
      <div className="mt-4 space-y-3">
        {store.inventory.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            role={role}
            orderQty={store.draftOrder[product.id] || 0}
            onChangeOrderQty={onChangeOrderQty}
            onChangeLiveStock={onChangeLiveStock}
          />
        ))}
      </div>

      {/* Primary bottom CTA button inside Cooler Card */}
      <div className="mt-5">
        {role === 'pulpero' ? (
          <button
            type="button"
            disabled={totalUnits === 0}
            onClick={onRequestSendTicket}
            className="w-full rounded-xl bg-gradient-to-r from-[#0F9D58] to-[#0B8A4B] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:shadow-none"
          >
            {totalUnits > 0
              ? `Enviar ticket (${totalUnits} ${
                  totalUnits === 1 ? 'unidad' : 'unidades'
                })`
              : 'Agrega unidades para enviar ticket'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onChangeRole('pulpero')}
            className="w-full rounded-xl bg-[#16467A] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#113761]"
          >
            Listo · Volver a vista Pulpero
          </button>
        )}
      </div>
    </section>
  )
}
