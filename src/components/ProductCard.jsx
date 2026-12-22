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

  return (
    <article
      className={`rounded-2xl border bg-white p-3.5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] transition sm:p-4 ${
        orderQty > 0 && role === 'pulpero'
          ? 'border-emerald-300 ring-1 ring-emerald-200/70'
          : status.isLow
            ? 'border-slate-200/90 hover:border-amber-300/80'
            : 'border-slate-200/80 hover:border-emerald-300/80'
      }`}
    >
      <div className="flex items-center gap-3.5">
        <ProductThumb src={product.image} alt={product.name} />

        {/* Middle product info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <h3 className="text-sm font-bold leading-snug text-slate-900 sm:text-[15px]">
              {product.name}
            </h3>
            <span className="shrink-0 text-xs font-semibold text-slate-500 tabular-nums">
              {formatColones(product.unitPrice)}
            </span>
          </div>

          {/* Exact presentation + subcategory */}
          <p className="mt-1 inline-flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-md bg-sky-50 px-2 py-0.5 font-semibold text-[#16467A] ring-1 ring-sky-200/70">
              {product.presentation}
            </span>
            {product.subcategory && (
              <span className="text-[10px] font-medium text-slate-400">
                {product.subcategory}
              </span>
            )}
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
            <span className="tabular-nums">
              Última visita:{' '}
              <strong className="font-semibold text-slate-700">
                {product.lastVisitStock} uds
              </strong>
            </span>
            <span className="tabular-nums">
              Quedan:{' '}
              <strong className={`font-bold ${status.textClass}`}>
                {product.stock} {unitLabel}
              </strong>
            </span>
          </div>

          {status.isLow && (
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
              <AlertTriangle className="h-3 w-3 text-amber-600" />
              Stock bajo
            </span>
          )}
        </div>

        {/* Right stepper controls */}
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          {role === 'pulpero' ? (
            <>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Restar pedido de ${product.name}`}
                  disabled={orderQty <= 0}
                  onClick={() =>
                    onChangeOrderQty(product.id, Math.max(0, orderQty - 1))
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>

                <span className="w-7 text-center text-base font-extrabold text-slate-900 tabular-nums">
                  {orderQty}
                </span>

                <button
                  type="button"
                  aria-label={`Sumar pedido de ${product.name}`}
                  onClick={() => onChangeOrderQty(product.id, orderQty + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <span
                className={`text-[11px] font-semibold tabular-nums ${
                  orderQty > 0 ? 'text-slate-600' : 'text-emerald-600'
                }`}
              >
                {orderQty > 0
                  ? `Por pedir: ${orderQty} ${orderQty === 1 ? 'ud' : 'uds'}`
                  : status.isLow
                    ? 'Sin pedir aún'
                    : 'Stock OK'}
              </span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Disminuir stock en cámara de ${product.name}`}
                  disabled={product.stock <= 0}
                  onClick={() =>
                    onChangeLiveStock(product.id, Math.max(0, product.stock - 1))
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>

                <span className="w-7 text-center text-base font-extrabold text-[#16467A] tabular-nums">
                  {product.stock}
                </span>

                <button
                  type="button"
                  aria-label={`Aumentar stock en cámara de ${product.name}`}
                  onClick={() => onChangeLiveStock(product.id, product.stock + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-800 transition hover:border-[#16467A]/40 hover:bg-sky-50 hover:text-[#16467A] active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {product.stock < product.targetStock ? (
                <button
                  type="button"
                  onClick={() => onChangeLiveStock(product.id, product.targetStock)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                >
                  <Check className="h-3 w-3" />
                  Dejar en {product.targetStock}
                </button>
              ) : (
                <span className="text-[11px] font-semibold text-emerald-600">
                  Stock actualizado
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  )
}
