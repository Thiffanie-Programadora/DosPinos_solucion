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
      <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
            <span>
              Guardado automático en <strong>localStorage</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onSwitchToPulpero}
            className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
          >
            Modo Pulpero
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.16)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="min-w-0">
          {totalUnits > 0 ? (
            <>
              <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <ShoppingCart className="h-3.5 w-3.5 text-teal-600" />
                <span>
                  {selectedItemsCount} prod. · {totalUnits} u.
                </span>
              </p>
              <p className="text-base font-extrabold leading-tight text-slate-900 tabular-nums">
                {formatColones(estimatedTotal)}{' '}
                <span className="text-[11px] font-normal text-slate-500">est.</span>
              </p>
            </>
          ) : (
            <p className="text-xs leading-snug text-slate-500">
              Agrega faltantes con <strong>+ / -</strong> para enviar tu ticket.
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={totalUnits === 0}
          onClick={onOpenSubmitModal}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
        >
          <Lock className="h-3.5 w-3.5" />
          <span>Enviar ticket</span>
        </button>
      </div>
    </div>
  )
}
