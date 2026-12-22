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
    <section className="mx-3.5 mt-5 pb-4">
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
        <ReceiptText className="h-4 w-4 text-emerald-700" />
        <h3>Tickets recientes en este dispositivo</h3>
      </div>

      <div className="mt-2 space-y-2">
        {tickets.slice(0, 3).map((ticket) => (
          <div
            key={ticket.orderId}
            className="rounded-2xl border border-slate-200 bg-white p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-bold text-slate-900">
                  {ticket.orderId}
                </p>
                <p className="text-[11px] text-slate-500">
                  {formatVisitDate(ticket.createdAt)} · {ticket.totalUnits} u. ·{' '}
                  <strong className="text-slate-700 tabular-nums">
                    {formatColones(ticket.estimatedTotal)}
                  </strong>
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                {ticket.status}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(ticket)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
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
                Abrir WhatsApp
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
