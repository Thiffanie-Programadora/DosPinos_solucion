import { AlertTriangle, Check, Minus, Plus } from 'lucide-react'
import { formatColones, getStockStatus } from '../utils/formatters'
import ProductThumb from './ProductThumb'

export default function ProductCard({
  product,
  role,
  orderQty,
  onChangeOrderQty,
  onChangeLiveStock,
}) {
  const status = getStockStatus(product.stock, product.minStock)
  const unitLabel = product.stock === 1 ? 'ud' : 'uds'
  const fillPercent = Math.min(
    100,
    Math.round((product.stock / Math.max(1, product.targetStock)) * 100),
  )
  const missingGap = Math.max(0, product.targetStock - product.stock)

  return (
    <article
      className={`group rounded-2xl border bg-white p-3.5 transition-all sm:p-4 ${
        orderQty > 0 && role === 'pulpero'
          ? 'border-emerald-300 bg-emerald-50/20 shadow-[0_6px_20px_-10px_rgba(15,157,88,0.25)]'
          : status.isLow
            ? 'border-amber-200/90 hover:border-amber-300 hover:shadow-sm'
            : 'border-slate-200/80 hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start gap-3.5 sm:items-center">
        <ProductThumb src={product.image} alt={product.name} />

        {/* Center: Name, presentation, visual stock bar */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <h3 className="text-sm font-bold leading-snug text-slate-900 sm:text-[15px]">
              {product.name}
            </h3>
            <span className="shrink-0 text-xs font-bold text-slate-700 tabular-nums">
              {formatColones(product.unitPrice)}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-[#16467A] ring-1 ring-sky-200/70">
              {product.presentation}
            </span>
            {status.isLow && (
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                <AlertTriangle className="h-3 w-3 text-amber-600" />
                Stock bajo
              </span>
            )}
          </div>

          {/* Stock counts + sleek visual stock bar */}
          <div className="mt-2">
            <div className="flex flex-wrap items-center justify-between gap-x-3 text-[11px] text-slate-500">
              <span className="tabular-nums">
                Quedan:{' '}
                <strong className={`font-bold ${status.textClass}`}>
                  {product.stock} {unitLabel}
                </strong>{' '}
                <span className="text-slate-400">
                  / meta {product.targetStock}
                </span>
              </span>
              <span className="hidden tabular-nums text-slate-400 sm:inline">
                Última visita: {product.lastVisitStock} uds
              </span>
            </div>

            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  status.isLow ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Stepper controls */}
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          {role === 'pulpero' ? (
            <>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Restar pedido de ${product.name}`}
                  disabled={orderQty <= 0}
                  onClick={() =>
                    onChangeOrderQty(product.id, Math.max(0, orderQty - 1))
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>

                <span className="w-7 text-center text-sm font-extrabold text-slate-900 tabular-nums">
                  {orderQty}
                </span>

                <button
                  type="button"
                  aria-label={`Sumar pedido de ${product.name}`}
                  onClick={() => onChangeOrderQty(product.id, orderQty + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0F9D58] text-white shadow-2xs transition hover:bg-[#0B8A4B] active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {orderQty > 0 ? (
                <span className="text-[11px] font-bold text-emerald-700 tabular-nums">
                  {formatColones(orderQty * product.unitPrice)}
                </span>
              ) : status.isLow && missingGap > 0 ? (
                <button
                  type="button"
                  onClick={() => onChangeOrderQty(product.id, missingGap)}
                  className="text-[11px] font-bold text-[#16467A] transition hover:underline"
                >
                  + Pedir {missingGap}
                </button>
              ) : (
                <span className="text-[11px] font-semibold text-emerald-600">
                  Stock OK
                </span>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Disminuir stock en cámara de ${product.name}`}
                  disabled={product.stock <= 0}
                  onClick={() =>
                    onChangeLiveStock(product.id, Math.max(0, product.stock - 1))
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>

                <span className="w-7 text-center text-sm font-extrabold text-[#16467A] tabular-nums">
                  {product.stock}
                </span>

                <button
                  type="button"
                  aria-label={`Aumentar stock en cámara de ${product.name}`}
                  onClick={() => onChangeLiveStock(product.id, product.stock + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#16467A] text-white shadow-2xs transition hover:bg-[#113761] active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {product.stock < product.targetStock ? (
                <button
                  type="button"
                  onClick={() => onChangeLiveStock(product.id, product.targetStock)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
                >
                  <Check className="h-3 w-3" />
                  Llenar ({product.targetStock})
                </button>
              ) : (
                <span className="text-[11px] font-semibold text-emerald-600">
                  En meta
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  )
}
