import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  Lock,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react'
import { STUDIO_CONFIG } from '../data/mockStores'
import { formatColones, normalizePhone } from '../utils/formatters'
import { buildTicketPayload } from '../utils/whatsappTicket'

export default function SecurityTicketModal({
  store,
  selectedItems,
  onClose,
  onTicketCreated,
}) {
  const [method, setMethod] = useState('pin')
  const [digits, setDigits] = useState(['', '', '', ''])
  const [phoneInput, setPhoneInput] = useState('')
  const [error, setError] = useState('')
  const [ticket, setTicket] = useState(null)
  const [copied, setCopied] = useState(false)
  const inputRefs = useRef([])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const totalUnits = selectedItems.reduce((sum, item) => sum + item.qty, 0)
  const estimatedTotal = selectedItems.reduce(
    (sum, item) => sum + item.qty * item.unitPrice,
    0,
  )

  function handleDigitChange(index, rawValue) {
    const clean = rawValue.replace(/\D/g, '')
    setError('')

    if (clean.length > 1) {
      const next = ['', '', '', '']
      for (let i = 0; i < 4; i += 1) next[i] = clean[i] || ''
      setDigits(next)
      inputRefs.current[Math.min(3, clean.length - 1)]?.focus()
      return
    }

    const next = [...digits]
    next[index] = clean
    setDigits(next)
    if (clean && index < 3) inputRefs.current[index + 1]?.focus()
  }

  function handleDigitKeyDown(index, event) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  function handleQuickFill() {
    setError('')
    if (method === 'pin') {
      setDigits(store.security.pin.split(''))
    } else {
      setPhoneInput(store.security.authorizedPhonesDisplay[0])
    }
  }

  function handleValidateAndCreate(event) {
    event.preventDefault()
    setError('')

    if (method === 'pin') {
      const joinedPin = digits.join('')
      if (joinedPin.length !== 4) {
        setError('Ingresa un PIN de exactamente 4 dígitos numéricos.')
        return
      }
      if (joinedPin !== store.security.pin) {
        setError(`PIN incorrecto para ${store.name}. Verifica tu código de 4 dígitos.`)
        return
      }

      const payload = buildTicketPayload({
        store,
        items: selectedItems,
        validationMethod: 'pin',
        validationValue: joinedPin,
      })
      setTicket(payload)
      onTicketCreated(payload)
      return
    }

    const normalized = normalizePhone(phoneInput)
    if (normalized.length < 8) {
      setError('Ingresa un teléfono válido de 8 dígitos (ej. 6207-4288).')
      return
    }

    if (!store.security.authorizedPhones.includes(normalized)) {
      setError(
        `El teléfono ingresado no está autorizado para ${store.name}. Verifica el número registrado.`,
      )
      return
    }

    const formatted = `${normalized.slice(0, 4)}-${normalized.slice(4)}`
    const payload = buildTicketPayload({
      store,
      items: selectedItems,
      validationMethod: 'phone',
      validationValue: formatted,
    })
    setTicket(payload)
    onTicketCreated(payload)
  }

  async function handleCopyTicket() {
    if (!ticket) return
    try {
      await navigator.clipboard.writeText(ticket.message)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = ticket.message
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="security-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div
          className={`flex items-start justify-between gap-3 px-5 py-4 text-white ${
            ticket
              ? 'bg-gradient-to-r from-[#075E54] via-[#0B7D4D] to-[#129957]'
              : 'bg-gradient-to-r from-[#0B2A4A] via-[#123D68] to-[#164E87]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-xs">
              {ticket ? (
                <ShieldCheck className="h-5 w-5 text-emerald-200" />
              ) : (
                <Lock className="h-4 w-4 text-sky-200" />
              )}
            </div>
            <div>
              <h2 id="security-modal-title" className="text-sm font-extrabold text-white">
                {ticket ? 'Pedido confirmado · WhatsApp' : 'Confirmar pedido con PIN'}
              </h2>
              <p className="text-xs text-sky-100/90">
                {store.name} · #{store.coolerId}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-white/75 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!ticket ? (
          <form onSubmit={handleValidateAndCreate} className="p-5">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs">
              <span className="text-slate-700">
                Pedido: <strong>{totalUnits} unidades</strong> ({selectedItems.length} prod.)
              </span>
              <span className="font-bold text-[#16467A] tabular-nums">
                {formatColones(estimatedTotal)}
              </span>
            </div>

            <p className="mt-3 text-center text-xs leading-relaxed text-slate-600">
              Para evitar pedidos falsos, ingresá el PIN de la pulpería o teléfono autorizado:
            </p>

            <div className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMethod('pin')
                  setError('')
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  method === 'pin'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <KeyRound className="h-3.5 w-3.5 text-[#16467A]" />
                PIN (4 dígitos)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMethod('phone')
                  setError('')
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  method === 'phone'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Phone className="h-3.5 w-3.5 text-[#16467A]" />
                Teléfono autorizado
              </button>
            </div>

            <div className="mt-4">
              {method === 'pin' ? (
                <div className="flex items-center justify-center gap-2.5">
                  {digits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        inputRefs.current[index] = el
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      aria-label={`Dígito ${index + 1} del PIN`}
                      placeholder="•"
                      value={digit}
                      onChange={(e) => handleDigitChange(index, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(index, e)}
                      className="h-13 w-13 rounded-xl border-2 border-slate-300 bg-slate-50/70 text-center text-xl font-extrabold text-slate-900 outline-none transition focus:border-[#16467A] focus:bg-white focus:ring-4 focus:ring-[#16467A]/10"
                    />
                  ))}
                </div>
              ) : (
                <input
                  type="tel"
                  inputMode="tel"
                  placeholder={`Ej. ${store.security.authorizedPhonesDisplay[0]}`}
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value)
                    if (error) setError('')
                  }}
                  className="w-full rounded-xl border-2 border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-center text-sm font-bold text-slate-900 tabular-nums outline-none transition focus:border-[#16467A] focus:bg-white focus:ring-4 focus:ring-[#16467A]/10"
                />
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-700">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Tel. autorizado:{' '}
                <strong className="font-semibold text-slate-900 tabular-nums">
                  {store.security.authorizedPhonesDisplay[0]}
                </strong>
              </span>
              <button
                type="button"
                onClick={handleQuickFill}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#16467A] shadow-2xs ring-1 ring-slate-200 transition hover:bg-sky-50"
              >
                <Zap className="h-3 w-3" />
                Autocompletar
              </button>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-[1.7] rounded-xl bg-[#0F4C81] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0B3B66]"
              >
                Confirmar y Generar Ticket
              </button>
            </div>
          </form>
        ) : (
          <div className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs">
              <div>
                <span className="font-mono font-bold text-slate-900">{ticket.orderId}</span>
                <p className="text-[11px] font-semibold text-emerald-700">
                  {ticket.validationText}
                </p>
              </div>
              <span className="animate-status-blink inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-extrabold text-amber-900">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-85" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
                </span>
                {ticket.status}
              </span>
            </div>

            <pre className="mt-3.5 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-3.5 font-sans text-xs leading-relaxed text-slate-800">
              {ticket.message}
            </pre>

            <div className="mt-4 space-y-2">
              <a
                href={ticket.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F9D58] px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#0B8A4B]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enviar por WhatsApp ({STUDIO_CONFIG.whatsappDisplay})</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyTicket}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      ¡Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-600" />
                      Copiar ticket
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
