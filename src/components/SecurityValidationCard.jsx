import { useRef, useState } from 'react'
import { AlertCircle, Check, KeyRound, Lock, Phone, Zap } from 'lucide-react'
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
      className={`rounded-3xl border bg-white p-5 shadow-[0_14px_40px_-20px_rgba(15,23,42,0.14)] transition ${
        highlighted
          ? 'border-[#16467A] ring-4 ring-[#16467A]/15'
          : isVerified
            ? 'border-emerald-300'
            : 'border-slate-200/90'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
              isVerified
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-[#16467A] text-white'
            }`}
          >
            {isVerified ? <Check className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Validación de Seguridad
            </h2>
            <p className="text-[11px] text-slate-500">
              Confirma el PIN o teléfono autorizado para emitir el ticket
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            isVerified
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {isVerified ? 'Verificado' : 'Paso 2'}
        </span>
      </div>

      {/* Mode toggle: PIN vs Authorized Phone */}
      <div className="mt-3.5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            setMethod('pin')
            setError('')
          }}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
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
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            method === 'phone'
              ? 'bg-white text-slate-900 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Phone className="h-3.5 w-3.5 text-[#16467A]" />
          Teléfono autorizado
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-3.5">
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
                className="h-12 w-12 rounded-xl border-2 border-slate-200 bg-slate-50/80 text-center text-lg font-extrabold text-slate-900 outline-none transition focus:border-[#16467A] focus:bg-white focus:ring-4 focus:ring-[#16467A]/10"
              />
            ))}
          </div>
        ) : (
          <div>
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
              className="w-full rounded-xl border-2 border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-center text-sm font-bold text-slate-900 tabular-nums outline-none transition focus:border-[#16467A] focus:bg-white focus:ring-4 focus:ring-[#16467A]/10"
            />
          </div>
        )}

        {/* Authorized phone info + quick fill */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1 font-medium">
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            Tel. autorizado:{' '}
            <strong className="font-semibold text-slate-800 tabular-nums">
              {store.security.authorizedPhonesDisplay[0]}
            </strong>
          </span>
          <button
            type="button"
            onClick={handleQuickFill}
            className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-[#16467A] ring-1 ring-slate-200 transition hover:bg-sky-50"
          >
            <Zap className="h-3 w-3" />
            Autocompletar
          </button>
        </div>

        {/* Clear validation error */}
        {error && (
          <div
            role="alert"
            className="mt-2.5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="mt-3.5 w-full rounded-xl bg-[#0F4C81] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0B3B66] active:scale-[0.99] sm:text-sm"
        >
          Confirmar y Generar Ticket
        </button>
      </form>
    </section>
  )
}
