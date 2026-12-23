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
    <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_14px_40px_-20px_rgba(15,23,42,0.14)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <MessageCircle className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              WhatsApp · Ticket de Pedido
            </h2>
            <p className="text-[11px] text-slate-500">
              Orden <strong className="font-mono text-slate-700">{orderLabel}</strong> ·{' '}
              {store.name}
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
          Pendiente de validación
        </span>
      </div>

      {/* Ticket line items */}
      <div className="mt-3.5 max-h-48 overflow-y-auto border-y border-dashed border-slate-200 py-3 pr-1">
        {displayItems.length === 0 ? (
          <p className="text-xs text-slate-400">
            Selecciona cantidades en el inventario para armar el ticket.
          </p>
        ) : (
          <ul className="space-y-2 text-xs text-slate-700">
            {displayItems.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-800">
                    <span className="font-extrabold text-[#16467A] tabular-nums">
                      {item.qty}×
                    </span>{' '}
                    {item.name}
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    {item.presentation}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-bold text-slate-700 tabular-nums">
                  {formatColones(item.qty * item.unitPrice)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Totals */}
      <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-xs">
        <span className="font-bold text-slate-700 tabular-nums">
          Total: {displayUnits} {displayUnits === 1 ? 'unidad' : 'unidades'}
        </span>
        <span className="text-sm font-extrabold text-[#16467A] tabular-nums">
          {formatColones(displayTotal)}{' '}
          <span className="text-[10px] font-semibold text-slate-400">est.</span>
        </span>
      </div>

      {/* Verification state + actions */}
      <div className="mt-3 flex items-center justify-between text-xs">
        {verifiedTicket ? (
          <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
            <Check className="h-4 w-4" />
            {verifiedTicket.validationText}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
            <Lock className="h-3.5 w-3.5" />
            Valida abajo para desbloquear el envío
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        {verifiedTicket ? (
          <>
            <a
              href={verifiedTicket.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F9D58] px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0B8A4B]"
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
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:border-emerald-400 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Validar PIN / teléfono para enviar</span>
          </button>
        )}
      </div>
    </section>
  )
}
