import { CheckCircle2, Lock, ShoppingCart } from 'lucide-react'
import { formatColones } from '../utils/formatters'

export default function OrderBar({
  role,
  selectedItemsCount,
  totalUnits,
  estimatedTotal,
  onOpenSubmitModal,
  onSwitchToPulpero,
}) {
  if (role === 'agente') {
    return (
      <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 px-3.5 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Cambios guardados en <strong className="font-semibold">localStorage</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onSwitchToPulpero}
            className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            Ver como Pulpero
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="sticky bottom-0 z-20 border-t border-emerald-100 bg-white/95 px-3.5 py-3 shadow-[0_-6px_20px_-10px_rgba(15,23,42,0.12)] backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          {totalUnits > 0 ? (
            <>
              <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <ShoppingCart className="h-3.5 w-3.5 text-emerald-700" />
                <span>
                  {selectedItemsCount} prod. · {totalUnits} u.
                </span>
              </p>
              <p className="text-base font-bold leading-tight text-slate-900 tabular-nums">
                {formatColones(estimatedTotal)}{' '}
                <span className="text-[11px] font-normal text-slate-500">est.</span>
              </p>
            </>
          ) : (
            <p className="text-xs leading-snug text-slate-500">
              Agrega productos faltantes para crear tu ticket de reposición.
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={totalUnits === 0}
          onClick={onOpenSubmitModal}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
        >
          <Lock className="h-3.5 w-3.5" />
          <span>Enviar ticket</span>
        </button>
      </div>
    </div>
  )
}
