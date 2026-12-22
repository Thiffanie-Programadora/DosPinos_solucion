import { useRef, useState } from 'react'
import { AlertCircle, Check, KeyRound, Phone, Sparkles } from 'lucide-react'
import { normalizePhone } from '../utils/formatters'

export default function SecurityValidationCard({
  store,
  totalUnits,
  highlighted,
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

  function handleQuickDemoFill() {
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
        setError('Ingresa los 4 dígitos del PIN de la pulpería.')
        return
      }
      if (joinedPin !== store.security.pin) {
        setError(
          `PIN incorrecto para ${store.name}. Verifica el código o usa "Prueba rápida".`,
        )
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
        `El teléfono no está autorizado para ${store.name}. Usa uno registrado o "Prueba rápida".`,
      )
      return
    }

    const formatted = `${normalized.slice(0, 4)}-${normalized.slice(4)}`
    onValidated({ method: 'phone', value: formatted })
  }

  return (
    <section
      id="validacion-seguridad"
      className={`rounded-[1.5rem] border bg-white p-5 shadow-[0_18px_45px_-18px_rgba(15,23,42,0.16)] transition sm:p-6 ${
        highlighted
          ? 'border-[#16467A] ring-4 ring-[#16467A]/15'
          : 'border-slate-200/90'
      }`}
    >
      <div className="text-center">
        <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
          Validación de Seguridad
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Para evitar pedidos falsos, ingresá el PIN de la pulpería o teléfono autorizado:
        </p>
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

      <form onSubmit={handleSubmit} className="mt-4">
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
              className="w-full rounded-xl border-2 border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-center text-sm font-bold text-slate-900 tabular-nums outline-none transition focus:border-[#16467A] focus:bg-white focus:ring-4 focus:ring-[#16467A]/10"
            />
          </div>
        )}

        {/* Authorized phone hint + Demo quick-fill */}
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
            onClick={handleQuickDemoFill}
            className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-bold text-[#16467A] ring-1 ring-slate-200 transition hover:bg-sky-50"
          >
            <Sparkles className="h-3 w-3" />
            Prueba rápida ({method === 'pin' ? store.security.pin : 'tel'})
          </button>
        </div>

        {/* Clear validation error */}
        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="mt-4 w-full rounded-xl bg-[#0F4C81] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B3B66] active:scale-[0.99]"
        >
          Confirmar y Generar Ticket
        </button>
      </form>
    </section>
  )
}
