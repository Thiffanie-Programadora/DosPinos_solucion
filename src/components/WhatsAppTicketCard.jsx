import { useState } from 'react'
import { Check, Copy, ExternalLink, Lock, MessageCircle } from 'lucide-react'
import { formatColones } from '../utils/formatters'

export default function WhatsAppTicketCard({
  store,
  selectedItems,
  totalUnits,
  estimatedTotal,
  verifiedTicket,
  onPromptSecurity,
}) {
  const [copied, setCopied] = useState(false)

  const displayItems = verifiedTicket ? verifiedTicket.items : selectedItems
  const displayUnits = verifiedTicket ? verifiedTicket.totalUnits : totalUnits
  const displayTotal = verifiedTicket ? verifiedTicket.estimatedTotal : estimatedTotal
  const orderLabel = verifiedTicket ? verifiedTicket.orderId : `#${store.coolerId}`

  async function handleCopy() {
    if (!verifiedTicket) return
    try {
      await navigator.clipboard.writeText(verifiedTicket.message)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = verifiedTicket.message
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <section className="rounded-[1.5rem] border border-slate-200/90 bg-white p-5 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.14)] sm:p-6">
      {/* Header matching WhatsApp · Ticket de Pedido */}
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white">
          <MessageCircle className="h-4 w-4" />
        </span>
        <h2 className="text-sm font-extrabold text-slate-900">
          WhatsApp · Ticket de Pedido
        </h2>
      </div>

      <div className="mt-3 space-y-0.5 text-xs text-slate-600">
        <p className="font-semibold text-slate-900">
          Orden {orderLabel} · {store.name}
        </p>
        <p>
          Estado:{' '}
          <span className="font-semibold text-amber-700">
            Pendiente de validación
          </span>
        </p>
      </div>

      {/* Ticket line items */}
      <div className="mt-3.5 border-y border-dashed border-slate-200 py-3">
        {displayItems.length === 0 ? (
          <p className="text-xs text-slate-400">
            Selecciona cantidades en la cámara fría para ver el detalle del ticket.
          </p>
        ) : (
          <ul className="space-y-1.5 text-xs text-slate-700">
            {displayItems.map((item) => (
              <li
                key={item.id}
                className="flex items-baseline justify-between gap-2"
              >
                <span className="truncate">
                  • <strong className="font-bold">{item.qty} u.</strong> {item.name}
                </span>
                <span className="shrink-0 text-[11px] text-slate-500 tabular-nums">
                  {formatColones(item.qty * item.unitPrice)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Totals */}
      <div className="mt-3 flex items-baseline justify-between text-xs">
        <span className="font-bold text-slate-900 tabular-nums">
          Total pedido: {displayUnits}{' '}
          {displayUnits === 1 ? 'unidad' : 'unidades'}
        </span>
        <span className="font-extrabold text-[#16467A] tabular-nums">
          {formatColones(displayTotal)} est.
        </span>
      </div>

      {/* Verification badge */}
      <div className="mt-3 flex items-center justify-between text-xs">
        {verifiedTicket ? (
          <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
            <Check className="h-4 w-4" />
            {verifiedTicket.validationText}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 font-medium text-slate-400">
            <Lock className="h-3.5 w-3.5" />
            Requiere validación PIN / teléfono
          </span>
        )}
      </div>

      {/* WhatsApp + Copy actions */}
      <div className="mt-3.5 flex flex-col gap-2 sm:flex-row">
        {verifiedTicket ? (
          <>
            <a
              href={verifiedTicket.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-emerald-500 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Enviar por WhatsApp</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copiar
                </>
              )}
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={displayUnits === 0}
            onClick={onPromptSecurity}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/40 px-4 py-2.5 text-xs font-bold text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Validar para desbloquear WhatsApp</span>
          </button>
        )}
      </div>
    </section>
  )
}
