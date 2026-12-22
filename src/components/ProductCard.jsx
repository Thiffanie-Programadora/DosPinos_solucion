import { Check, Minus, Plus } from 'lucide-react'
import { formatColones, getStockStatus } from '../utils/formatters'

export default function ProductCard({
  product,
  role,
  orderQty,
  onChangeOrderQty,
  onChangeLiveStock,
}) {
  const status = getStockStatus(product.stock, product.minStock)
  const fillPercent = Math.min(
    100,
    Math.round((product.stock / Math.max(1, product.targetStock)) * 100),
  )
  const suggestedGap = Math.max(0, product.targetStock - product.stock)

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border bg-white p-4 transition hover:shadow-sm ${
        orderQty > 0 && role === 'pulpero'
          ? 'border-teal-400/90 ring-1 ring-teal-500/20'
          : status.key === 'critical'
            ? 'border-rose-200/90'
            : status.key === 'low'
              ? 'border-amber-200/90'
              : 'border-slate-200/80'
      }`}
    >
      <div>
        {/* SKU, category, status */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
              {product.sku}
            </span>
            <span>{product.category}</span>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${status.badgeClass}`}
          >
            {status.label}
          </span>
        </div>

        {/* Name & price */}
        <div className="mt-2.5 flex items-baseline justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold leading-snug text-slate-900">
              {product.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">{product.presentation}</p>
          </div>
          <span className="shrink-0 text-sm font-bold text-slate-900 tabular-nums">
            {formatColones(product.unitPrice)}
          </span>
        </div>

        {/* Stock meter */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600">
              En cámara:{' '}
              <strong className="font-bold text-slate-900 tabular-nums">
                {product.stock} u.
              </strong>
            </span>
            <span className="text-[11px] text-slate-500 tabular-nums">
              Mín. {product.minStock} · Meta {product.targetStock}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${status.barClass}`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action footer */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        {role === 'pulpero' ? (
          <>
            <div className="min-w-0">
              {orderQty > 0 ? (
                <p className="text-xs font-bold text-teal-700 tabular-nums">
                  {formatColones(orderQty * product.unitPrice)}
                </p>
              ) : suggestedGap > 0 && status.isLow ? (
                <button
                  type="button"
                  onClick={() => onChangeOrderQty(product.id, suggestedGap)}
                  className="text-xs font-semibold text-teal-700 transition hover:text-teal-900 hover:underline"
                >
                  + Sugerido ({suggestedGap})
                </button>
              ) : (
                <span className="text-xs text-slate-400">Stock suficiente</span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`Restar pedido de ${product.name}`}
                disabled={orderQty <= 0}
                onClick={() => onChangeOrderQty(product.id, Math.max(0, orderQty - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold tabular-nums text-slate-900">
                {orderQty}
              </span>
              <button
                type="button"
                aria-label={`Sumar pedido de ${product.name}`}
                onClick={() => onChangeOrderQty(product.id, orderQty + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white transition hover:bg-teal-700 active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </>
        ) : (
          <>
            <div>
              {product.stock < product.targetStock ? (
                <button
                  type="button"
                  onClick={() => onChangeLiveStock(product.id, product.targetStock)}
                  className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-800 transition hover:bg-teal-100"
                >
                  <Check className="h-3 w-3" />
                  Dejar en meta ({product.targetStock})
                </button>
              ) : (
                <span className="text-xs font-medium text-teal-700">
                  En meta
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`Disminuir stock en cámara de ${product.name}`}
                disabled={product.stock <= 0}
                onClick={() =>
                  onChangeLiveStock(product.id, Math.max(0, product.stock - 1))
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold tabular-nums text-slate-900">
                {product.stock}
              </span>
              <button
                type="button"
                aria-label={`Aumentar stock en cámara de ${product.name}`}
                onClick={() => onChangeLiveStock(product.id, product.stock + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white transition hover:bg-teal-800 active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  )
}
