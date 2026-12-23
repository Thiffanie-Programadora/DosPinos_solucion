import { useRef, useState } from 'react'
import {
  AlertCircle,
  Check,
  KeyRound,
  Lock,
  Phone,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { normalizePhone } from '../utils/formatters'

export default function SecurityValidationCard({
  store,
  totalUnits,
  highlighted,
  isVerified,
  onValidated,
}) {
  const [method, setMethod] = useState('pin')
  const [digits, setDigits] = useState(['', '', '', ''])
  const [phoneInput, setPhoneInput] = useState('')
  const [error, setError] = useState('')
  const inputRefs = useRef([])

  const pinComplete = digits.every((d) => d.length === 1)

  function handleDigitChange(index, rawValue) {
    const clean = rawValue.replace(/\D/g, '')
    setError('')

    if (clean.length > 1) {
      const next = ['', '', '', '']
      for (let i = 0; i < 4; i += 1) {
        next[i] = clean[i] || ''
      }
      setDigits(next)
      const focusIdx = Math.min(3, clean.length - 1)
      inputRefs.current[focusIdx]?.focus()
      return
    }

    const next = [...digits]
    next[index] = clean
    setDigits(next)

    if (clean && index < 3) {
      inputRefs.current[index + 1]?.focus()
    }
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

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (totalUnits <= 0) {
      setError('Agrega al menos 1 unidad en la cámara fría antes de generar el ticket.')
      return
    }

    if (method === 'pin') {
      const joinedPin = digits.join('')
      if (joinedPin.length !== 4) {
        setError('Ingresa los 4 dígitos del PIN asignado a esta pulpería.')
        return
      }
      if (joinedPin !== store.security.pin) {
        setError(`PIN incorrecto para ${store.name}. Verifica tu código de 4 dígitos.`)
        return
      }

      onValidated({ method: 'pin', value: joinedPin })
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
    onValidated({ method: 'phone', value: formatted })
  }

  return (
    <section
      id="validacion-seguridad"
      className={`overflow-hidden rounded-[1.75rem] border bg-white shadow-[0_18px_45px_-22px_rgba(11,42,74,0.28)] transition ${
        highlighted
          ? 'border-[#16467A] ring-4 ring-[#16467A]/20'
          : isVerified
            ? 'border-emerald-300'
            : 'border-slate-200/90'
      }`}
    >
      {/* Rich Navy Security Header */}
      <div
        className={`relative overflow-hidden px-5 py-4 text-white ${
          isVerified
            ? 'bg-gradient-to-r from-[#0B6E4F] to-[#0F9D58]'
            : 'bg-gradient-to-r from-[#0B2A4A] via-[#123D68] to-[#164E87]'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-sky-300/15 blur-2xl"
        />

        <div className="relative flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-xs">
              {isVerified ? (
                <ShieldCheck className="h-5 w-5 text-emerald-200" />
              ) : (
                <Lock className="h-5 w-5 text-sky-200" />
              )}
            </span>
            <div>
              <p className="text-[10px] font-bold tracking-wider text-sky-200 uppercase">
                {isVerified ? 'Acceso verificado' : 'Paso 2 · Protección comercial'}
              </p>
              <h2 className="text-sm font-extrabold tracking-tight text-white">
                Validación de Seguridad
              </h2>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ring-1 backdrop-blur-xs ${
              isVerified
                ? 'bg-white/20 text-white ring-white/40'
                : 'bg-white/10 text-sky-100 ring-white/20'
            }`}
          >
            {isVerified ? 'Verificado ✓' : 'Requerido'}
          </span>
        </div>
      </div>

      {/* Vault body */}
      <div className="p-5">
        <p className="text-xs leading-relaxed text-slate-600">
          Confirma con el <strong>PIN de 4 dígitos</strong> o el{' '}
          <strong>teléfono autorizado</strong> de{' '}
          <span className="font-semibold text-slate-800">{store.name}</span>.
        </p>

        {/* Mode toggle: PIN vs Authorized Phone */}
        <div className="mt-3.5 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMethod('pin')
              setError('')
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              method === 'pin'
                ? 'bg-white text-[#16467A] shadow-xs ring-1 ring-slate-200/80'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            PIN (4 dígitos)
          </button>
          <button
            type="button"
            onClick={() => {
              setMethod('phone')
              setError('')
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              method === 'phone'
                ? 'bg-white text-[#16467A] shadow-xs ring-1 ring-slate-200/80'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Phone className="h-3.5 w-3.5" />
            Teléfono
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4">
          {method === 'pin' ? (
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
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
                    className={`h-13 w-13 rounded-2xl border-2 bg-white text-center text-xl font-extrabold text-slate-900 shadow-2xs outline-none transition ${
                      pinComplete
                        ? 'border-emerald-400 ring-2 ring-emerald-500/15'
                        : 'border-slate-200 focus:border-[#16467A] focus:ring-4 focus:ring-[#16467A]/10'
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
              <label htmlFor="card-phone-input" className="sr-only">
                Teléfono autorizado
              </label>
              <input
                id="card-phone-input"
                type="tel"
                inputMode="tel"
                placeholder={`Ej. ${store.security.authorizedPhonesDisplay[0]}`}
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value)
                  if (error) setError('')
                }}
                className="w-full rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2.5 text-center text-sm font-bold text-slate-900 tabular-nums shadow-2xs outline-none transition focus:border-[#16467A] focus:ring-4 focus:ring-[#16467A]/10"
              />
            </div>
          )}

          {/* Authorized phone info + quick fill */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-2 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check className="h-2.5 w-2.5" />
              </span>
              Tel. autorizado:{' '}
              <strong className="font-bold text-slate-800 tabular-nums">
                {store.security.authorizedPhonesDisplay[0]}
              </strong>
            </span>
            <button
              type="button"
              onClick={handleQuickFill}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#16467A] shadow-2xs ring-1 ring-slate-200 transition hover:border-sky-300 hover:bg-sky-50"
            >
              <Zap className="h-3 w-3 text-amber-500" />
              Autocompletar
            </button>
          </div>

          {/* Clear validation error */}
          {error && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B2A4A] via-[#124576] to-[#0F6B54] px-4 py-3 text-xs font-bold text-white shadow-md shadow-sky-900/20 transition hover:brightness-110 active:scale-[0.99] sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            <span>Confirmar y Generar Ticket</span>
          </button>
        </form>
      </div>
    </section>
  )
}
