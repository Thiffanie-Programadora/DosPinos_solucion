import { useState } from 'react'
import { Check, Copy, ExternalLink, ReceiptText } from 'lucide-react'
import { formatColones, formatVisitDate } from '../utils/formatters'

export default function RecentTickets({ tickets }) {
  const [copiedId, setCopiedId] = useState(null)

  if (!tickets || tickets.length === 0) return null

  async function handleCopy(ticket) {
    try {
      await navigator.clipboard.writeText(ticket.message)
      setCopiedId(ticket.orderId)
      window.setTimeout(() => setCopiedId(null), 1800)
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <section className="rounded-[1.5rem] border border-slate-200/90 bg-white p-5 shadow-xs">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
        <ReceiptText className="h-4 w-4 text-[#16467A]" />
        <h3>Pedidos recientes</h3>
      </div>

      <div className="mt-3 space-y-2.5">
        {tickets.slice(0, 3).map((ticket) => (
          <div
            key={ticket.orderId}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-bold text-slate-900">
                  Orden {ticket.orderId}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {formatVisitDate(ticket.createdAt)} · {ticket.totalUnits} u. ·{' '}
                  <strong className="text-slate-800 tabular-nums">
                    {formatColones(ticket.estimatedTotal)}
                  </strong>
                </p>
              </div>
              <span className="animate-status-blink inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-85" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-500" />
                </span>
                {ticket.status}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(ticket)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                {copiedId === ticket.orderId ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copiar
                  </>
                )}
              </button>
              <a
                href={ticket.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                WhatsApp
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
