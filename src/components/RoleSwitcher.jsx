import { ClipboardCheck, ShoppingBasket, Sparkles, Trash2, Truck } from 'lucide-react'

export default function RoleSwitcher({
  role,
  onChangeRole,
  onSuggestMissing,
  onClearDraft,
  hasDraft,
  onRecordVisit,
  lowStockCount,
}) {
  return (
    <section className="mx-3.5 mt-3">
      {/* Single-line dual role segmented toggle */}
      <div
        role="tablist"
        aria-label="Cambiar rol operativo"
        className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={role === 'pulpero'}
          onClick={() => onChangeRole('pulpero')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
            role === 'pulpero'
              ? 'bg-white text-emerald-800 shadow-xs ring-1 ring-emerald-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShoppingBasket className="h-4 w-4 shrink-0" />
          <span className="truncate">Modo Pulpero</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={role === 'agente'}
          onClick={() => onChangeRole('agente')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
            role === 'agente'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Truck className="h-4 w-4 shrink-0" />
          <span className="truncate">Modo Agente</span>
        </button>
      </div>

      {/* Contextual single-bar helper actions */}
      {role === 'pulpero' ? (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2">
          <p className="text-[11px] leading-snug text-emerald-900">
            Revisa faltantes y suma unidades con <strong>+ / -</strong>.
          </p>
          <div className="flex items-center gap-1.5">
            {lowStockCount > 0 && (
              <button
                type="button"
                onClick={onSuggestMissing}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-800 active:scale-[0.98]"
              >
                <Sparkles className="h-3 w-3" />
                Sugerir faltantes
              </button>
            )}
            {hasDraft && (
              <button
                type="button"
                onClick={onClearDraft}
                title="Vaciar pedido"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:border-red-200 hover:text-red-700"
              >
                <Trash2 className="h-3 w-3" />
                Limpiar
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <p className="text-[11px] leading-snug text-slate-700">
            Actualiza el stock real en cámara; se guarda al instante en este dispositivo.
          </p>
          <button
            type="button"
            onClick={onRecordVisit}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98]"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Registrar visita hoy
          </button>
        </div>
      )}
    </section>
  )
}
