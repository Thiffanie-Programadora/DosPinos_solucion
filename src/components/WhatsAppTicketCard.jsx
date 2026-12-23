import { useState } from 'react'
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Lock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { STUDIO_CONFIG } from '../data/mockStores'
import { formatColones } from '../utils/formatters'

function resolveThumb(src) {
  if (!src) return ''
  if (/^https?:\/\//i.test(src) || src.startsWith('data:')) return src
  const base = import.meta.env.BASE_URL || './'
  return `${base.replace(/\/?$/, '/')}${src.replace(/^\/+/, '')}`
}

export default function WhatsAppTicketCard({
  store,
  selectedItems,
  totalUnits,
  estimatedTotal,
  verifiedTicket,
  onPromptSecurity,
  onRemoveItem,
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
    <section className="overflow-hidden rounded-[1.75rem] border border-slate-200/90 bg-white shadow-[0_18px_45px_-22px_rgba(11,94,75,0.28)]">
      {/* Rich WhatsApp Emerald Ticket Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#075E54] via-[#0B7D4D] to-[#129957] px-5 py-4 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-emerald-300/20 blur-2xl"
        />

        <div className="relative flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-xs">
              <MessageCircle className="h-5 w-5 text-white" />
            </span>
            <div>
              <p className="text-[10px] font-bold tracking-wider text-emerald-100 uppercase">
                Resumen del pedido
              </p>
              <h2 className="text-sm font-extrabold tracking-tight text-white">
                Ticket de Pedido · WhatsApp
              </h2>
            </div>
          </div>

          <span
            className={`animate-status-blink inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold ring-1 backdrop-blur-xs ${
              verifiedTicket
                ? 'bg-emerald-300/25 text-white ring-emerald-200/70'
                : 'bg-amber-400/25 text-amber-50 ring-amber-300/70'
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-90 ${
                  verifiedTicket ? 'bg-emerald-300' : 'bg-amber-300'
                }`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  verifiedTicket ? 'bg-emerald-200' : 'bg-amber-300'
                }`}
              />
            </span>
            <span>{verifiedTicket ? 'Listo · Pendiente validación' : 'Pendiente de validación'}</span>
          </span>
        </div>

        {/* Metadata bar */}
        <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black/15 px-3 py-1.5 text-[11px] text-emerald-50 ring-1 ring-white/10">
          <span className="font-mono font-bold text-white">Orden {orderLabel}</span>
          <span className="truncate text-emerald-100">{store.name}</span>
        </div>
      </div>

      {/* Receipt body */}
      <div className="relative p-5">
        {/* Decorative subtle ticket side notches */}
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -left-2.5 h-5 w-5 rounded-full bg-slate-50 ring-1 ring-slate-200/80"
        />
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -right-2.5 h-5 w-5 rounded-full bg-slate-50 ring-1 ring-slate-200/80"
        />

        {/* Line items with mini product photos */}
        {displayItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-6 text-center">
            <Sparkles className="mx-auto h-5 w-5 text-emerald-600/70" />
            <p className="mt-1.5 text-xs font-bold text-slate-700">
              Tu ticket está listo para armarse
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Suma productos con <strong>+ / -</strong> en la cámara fría para ver el detalle aquí.
            </p>
          </div>
        ) : (
          <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {displayItems.map((item) => (
              <li
                key={item.id}
                className="group flex items-center gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/75 p-2 transition hover:border-emerald-200 hover:bg-emerald-50/30"
              >
                <div className="flex h-10 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/70 bg-white p-0.5">
                  {item.image && (
                    <img
                      src={resolveThumb(item.image)}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {item.name}
                  </p>
                  <p className="truncate text-[10px] text-slate-500">
                    <span className="font-extrabold text-emerald-700 tabular-nums">
                      {item.qty} u.
                    </span>{' '}
                    · {item.presentation}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="text-xs font-extrabold text-slate-800 tabular-nums">
                    {formatColones(item.qty * item.unitPrice)}
                  </span>
                  {!verifiedTicket && onRemoveItem && (
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Quitar ${item.name}`}
                      className="rounded-lg p-1 text-slate-300 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Dashed divider */}
        <div className="my-4 border-t border-dashed border-slate-200" />

        {/* Elevated totals card */}
        <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 via-white to-sky-50/50 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-slate-500">
                Total del pedido ({displayItems.length}{' '}
                {displayItems.length === 1 ? 'producto' : 'productos'})
              </p>
              <p className="mt-0.5 text-sm font-extrabold text-slate-900 tabular-nums">
                {displayUnits} {displayUnits === 1 ? 'unidad' : 'unidades'}
              </p>
            </div>

            <div className="text-right">
              <p className="text-[10px] font-bold tracking-wide text-emerald-700 uppercase">
                Total estimado
              </p>
              <p className="text-xl font-extrabold leading-none text-[#16467A] tabular-nums">
                {formatColones(displayTotal)}
              </p>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-emerald-100 pt-2 text-[11px]">
            <span className="text-slate-500">
              Destino:{' '}
              <strong className="font-semibold text-slate-700 tabular-nums">
                WhatsApp {STUDIO_CONFIG.whatsappDisplay}
              </strong>
            </span>
            {verifiedTicket ? (
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {verifiedTicket.validationText}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                <Lock className="h-3 w-3" />
                Sin validar
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          {verifiedTicket ? (
            <>
              <a
                href={verifiedTicket.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F9D58] to-[#0B8A4B] px-4 py-3 text-xs font-bold text-white shadow-md shadow-emerald-600/25 transition hover:brightness-105 active:scale-[0.99]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enviar por WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-85" />
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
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
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B2A4A] via-[#124576] to-[#0F6B54] px-4 py-3 text-xs font-bold text-white shadow-md shadow-sky-900/20 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:shadow-none"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <span>Confirmar pedido</span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
