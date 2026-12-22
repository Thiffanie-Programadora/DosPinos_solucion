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
      className={`rounded-2xl border bg-white p-3.5 transition ${
        orderQty > 0 && role === 'pulpero'
          ? 'border-emerald-300 ring-1 ring-emerald-200/70'
          : status.key === 'critical'
            ? 'border-red-200/90'
            : status.key === 'low'
              ? 'border-amber-200/90'
              : 'border-slate-200/90'
      }`}
    >
      {/* Top row: product info + stock status badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">
              {product.sku}
            </span>
            <span>{product.category}</span>
          </div>
          <h3 className="mt-1 text-sm font-bold leading-tight text-slate-900">
            {product.name}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {product.presentation} ·{' '}
            <span className="font-semibold text-slate-700 tabular-nums">
              {formatColones(product.unitPrice)}
            </span>
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${status.badgeClass}`}
        >
          {status.label}
        </span>
      </div>

      {/* Stock level bar */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-600">
            Stock actual:{' '}
            <strong className="font-bold text-slate-900 tabular-nums">
              {product.stock} u.
            </strong>
          </span>
          <span className="text-slate-500 tabular-nums">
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

      {/* Controls footer */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
        {role === 'pulpero' ? (
          <>
            <div className="min-w-0">
              {orderQty > 0 ? (
                <p className="text-xs font-semibold text-emerald-700 tabular-nums">
                  Subtotal: {formatColones(orderQty * product.unitPrice)}
                </p>
              ) : suggestedGap > 0 && status.isLow ? (
                <button
                  type="button"
                  onClick={() => onChangeOrderQty(product.id, suggestedGap)}
                  className="text-xs font-semibold text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-800"
                >
                  Pedir sugerido (+{suggestedGap})
                </button>
              ) : (
                <span className="text-xs text-slate-400">Sin faltante urgente</span>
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
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-2xs transition hover:bg-emerald-800 active:scale-95"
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
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-100"
                >
                  <Check className="h-3 w-3" />
                  Dejar en meta ({product.targetStock})
                </button>
              ) : (
                <span className="text-xs font-medium text-emerald-700">
                  Cámara al día
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="mr-1 text-[11px] font-medium text-slate-500">Stock:</span>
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
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white shadow-2xs transition hover:bg-slate-800 active:scale-95"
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
