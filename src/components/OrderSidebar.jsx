import {
  CheckCircle2,
  ClipboardCheck,
  Lock,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { STUDIO_CONFIG } from '../data/mockStores'
import { formatColones } from '../utils/formatters'

export default function OrderSidebar({
  store,
  role,
  selectedItems,
  totalUnits,
  estimatedTotal,
  lowStockCount,
  onSuggestMissing,
  onClearDraft,
  onOpenSubmitModal,
  onRecordVisit,
  onSwitchToPulpero,
  onChangeOrderQty,
}) {
  if (role === 'agente') {
    return (
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-teal-400">
            <ClipboardCheck className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Panel de visita · Agente</h2>
            <p className="text-xs text-slate-500">
              {store.coolerLabel} · {store.routeCode}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-600">SKUs con stock bajo</span>
            <strong className="font-bold text-slate-900 tabular-nums">{lowStockCount}</strong>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Persistencia local</span>
            <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Activa (localStorage)
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Próxima ventana sugerida</span>
            <strong className="font-semibold text-slate-800">{store.nextVisitWindow}</strong>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          Cada ajuste en el inventario actualiza inmediatamente lo que verá el pulpero al escanear el QR de la cámara fría.
        </p>

        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={onRecordVisit}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
          >
            <ClipboardCheck className="h-4 w-4 text-teal-400" />
            Registrar visita de hoy
          </button>

          <button
            type="button"
            onClick={onSwitchToPulpero}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cambiar a Modo Pulpero
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-200/70">
            <ShoppingCart className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Ticket de reposición</h2>
            <p className="text-xs text-slate-500">{store.name}</p>
          </div>
        </div>

        {selectedItems.length > 0 && (
          <button
            type="button"
            onClick={onClearDraft}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Vaciar
          </button>
        )}
      </div>

      {selectedItems.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center">
          <p className="text-xs font-semibold text-slate-700">
            Tu ticket todavía está vacío
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
            Usa los botones <strong>+ / -</strong> en los productos o carga automáticamente los faltantes detectados.
          </p>
          {lowStockCount > 0 && (
            <button
              type="button"
              onClick={onSuggestMissing}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Sugerir faltantes ({lowStockCount})
            </button>
          )}
        </div>
      ) : (
        <>
          <ul className="mt-4 max-h-64 divide-y divide-slate-100 overflow-y-auto pr-1">
            {selectedItems.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">{item.name}</p>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    {item.qty} × {formatColones(item.unitPrice)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 tabular-nums">
                    {formatColones(item.qty * item.unitPrice)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Quitar ${item.name} del ticket`}
                    onClick={() => onChangeOrderQty(item.id, 0)}
                    className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-3 space-y-1.5 rounded-2xl bg-slate-50 p-3.5 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>Total unidades</span>
              <strong className="font-bold text-slate-900 tabular-nums">{totalUnits} u.</strong>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Estado inicial</span>
              <span className="rounded-full bg-amber-100/80 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                Pendiente de validación
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200/80 pt-2 text-sm">
              <span className="font-semibold text-slate-800">Total estimado</span>
              <strong className="text-base font-extrabold text-slate-900 tabular-nums">
                {formatColones(estimatedTotal)}
              </strong>
            </div>
          </div>
        </>
      )}

      <button
        type="button"
        disabled={totalUnits === 0}
        onClick={onOpenSubmitModal}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
      >
        <Lock className="h-3.5 w-3.5" />
        <span>Enviar ticket por WhatsApp</span>
      </button>

      <div className="mt-3.5 flex items-start gap-2 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 text-[11px] leading-relaxed text-slate-500">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
        <p>
          Al enviar se solicita <strong>PIN de 4 dígitos</strong> o{' '}
          <strong>teléfono autorizado</strong>. Salida directa a WhatsApp{' '}
          <span className="font-semibold text-slate-700 tabular-nums">
            {STUDIO_CONFIG.whatsappDisplay}
          </span>
          .
        </p>
      </div>
    </div>
  )
}
