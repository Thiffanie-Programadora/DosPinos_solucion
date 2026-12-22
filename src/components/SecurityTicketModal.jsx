import { useEffect, useState } from 'react'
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
  Sparkles,
  X,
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
  const [pinInput, setPinInput] = useState('')
  const [phoneInput, setPhoneInput] = useState('')
  const [error, setError] = useState('')
  const [ticket, setTicket] = useState(null)
  const [copied, setCopied] = useState(false)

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

  function handleQuickDemoFill() {
    setError('')
    if (method === 'pin') {
      setPinInput(store.security.pin)
    } else {
      setPhoneInput(store.security.authorizedPhonesDisplay[0])
    }
  }

  function handleValidateAndCreate(event) {
    event.preventDefault()
    setError('')

    if (method === 'pin') {
      const cleanPin = pinInput.replace(/\D/g, '')
      if (cleanPin.length !== 4) {
        setError('Ingresa un PIN de exactamente 4 dígitos numéricos.')
        return
      }
      if (cleanPin !== store.security.pin) {
        setError(
          `PIN incorrecto para ${store.name} (${store.coolerLabel}). Verifica el código o usa la prueba rápida demo.`,
        )
        return
      }

      const payload = buildTicketPayload({
        store,
        items: selectedItems,
        validationMethod: 'pin',
        validationValue: cleanPin,
      })
      setTicket(payload)
      onTicketCreated(payload)
      return
    }

    const normalized = normalizePhone(phoneInput)
    if (normalized.length < 8) {
      setError('Ingresa un número de teléfono de Costa Rica de 8 dígitos (ej. 8845-1209).')
      return
    }

    if (!store.security.authorizedPhones.includes(normalized)) {
      setError(
        `El teléfono ingresado no está autorizado para ${store.name}. Verifica el número o usa la prueba rápida demo.`,
      )
      return
    }

    const formattedDisplay = `${normalized.slice(0, 4)}-${normalized.slice(4)}`
    const payload = buildTicketPayload({
      store,
      items: selectedItems,
      validationMethod: 'phone',
      validationValue: formattedDisplay,
    })
    setTicket(payload)
    onTicketCreated(payload)
  }

  async function handleCopyTicket() {
    if (!ticket) return
    try {
      await navigator.clipboard.writeText(ticket.message)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = ticket.message
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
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
        {/* Modal header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                ticket ? 'bg-teal-50 text-teal-700' : 'bg-slate-900 text-teal-400'
              }`}
            >
              {ticket ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
            </div>
            <div>
              <h2
                id="security-modal-title"
                className="text-sm font-bold text-slate-900"
              >
                {ticket ? 'Ticket generado y listo' : 'Candado de seguridad'}
              </h2>
              <p className="text-xs text-slate-500">
                {store.name} · {store.coolerLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!ticket ? (
          <form onSubmit={handleValidateAndCreate} className="p-5">
            {/* Compact order summary */}
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs">
              <span className="text-slate-700">
                Resumen: <strong>{selectedItems.length} productos</strong> ({totalUnits} u.)
              </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {formatColones(estimatedTotal)}
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Para proteger los pedidos desde el código QR, confirma tu identidad con el{' '}
              <strong>PIN de 4 dígitos</strong> o un <strong>teléfono autorizado</strong> de la pulpería.
            </p>

            {/* Method selector tabs */}
            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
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
                <KeyRound className="h-3.5 w-3.5 text-teal-600" />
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
                <Phone className="h-3.5 w-3.5 text-teal-600" />
                Teléfono autorizado
              </button>
            </div>

            {/* Input field */}
            <div className="mt-4">
              {method === 'pin' ? (
                <div>
                  <label
                    htmlFor="security-pin-input"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    PIN de cámara fría
                  </label>
                  <input
                    id="security-pin-input"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    autoComplete="one-time-code"
                    placeholder="••••"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                      if (error) setError('')
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-center font-mono text-xl font-bold tracking-[0.45em] text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                  />
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="security-phone-input"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Teléfono registrado de la pulpería
                  </label>
                  <input
                    id="security-phone-input"
                    type="tel"
                    inputMode="tel"
                    placeholder="Ej. 8845-1209"
                    value={phoneInput}
                    onChange={(e) => {
                      setPhoneInput(e.target.value)
                      if (error) setError('')
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 tabular-nums outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                  />
                </div>
              )}
            </div>

            {/* Clear error message */}
            {error && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Demo helper box */}
            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-dashed border-teal-300 bg-teal-50/50 px-3 py-2.5">
              <div className="text-[11px] leading-snug text-teal-950">
                <span className="font-semibold">Modo demo:</span>{' '}
                {method === 'pin' ? (
                  <>
                    PIN válido{' '}
                    <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-slate-900">
                      {store.security.pin}
                    </code>
                  </>
                ) : (
                  <>
                    Tel. autorizado{' '}
                    <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-slate-900">
                      {store.security.authorizedPhonesDisplay[0]}
                    </code>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={handleQuickDemoFill}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 shadow-2xs ring-1 ring-teal-200 transition hover:bg-teal-100"
              >
                <Sparkles className="h-3 w-3" />
                Prueba rápida
              </button>
            </div>

            {/* Submit buttons */}
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-[1.6] rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700 active:scale-[0.98]"
              >
                Validar y generar ticket
              </button>
            </div>
          </form>
        ) : (
          <div className="p-5">
            {/* Verified status strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs">
              <div>
                <span className="font-mono font-bold text-slate-900">
                  {ticket.orderId}
                </span>
                <p className="text-[11px] text-teal-800">{ticket.validationText}</p>
              </div>
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                {ticket.status}
              </span>
            </div>

            {/* Structured WhatsApp ticket preview */}
            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Vista previa del ticket estructurado
              </p>
              <pre className="mt-1.5 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-3.5 font-sans text-xs leading-relaxed text-slate-800">
                {ticket.message}
              </pre>
            </div>

            {/* Primary WhatsApp + Copy actions */}
            <div className="mt-4 space-y-2">
              <a
                href={ticket.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enviar por WhatsApp ({STUDIO_CONFIG.whatsappDisplay})</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyTicket}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-teal-300 hover:bg-teal-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-teal-600" />
                      <span>¡Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-600" />
                      <span>Copiar ticket</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                >
                  Cerrar ventana
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
