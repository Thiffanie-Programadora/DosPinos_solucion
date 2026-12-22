import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Check, Copy, Download, Globe, Printer, X } from 'lucide-react'
import { STUDIO_CONFIG } from '../data/mockStores'
import { buildCoolerQrUrl } from '../utils/storage'
import DosPinosLogo from './DosPinosLogo'

export default function QrModal({
  store,
  initialRole = 'pulpero',
  qrBaseUrl,
  onChangeQrBaseUrl,
  onClose,
}) {
  const [targetRole, setTargetRole] = useState(initialRole)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [copied, setCopied] = useState(false)

  const qrUrl = buildCoolerQrUrl(qrBaseUrl, store.id, targetRole)

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  useEffect(() => {
    let active = true
    QRCode.toDataURL(qrUrl, {
      width: 420,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#0F2942',
        light: '#FFFFFF',
      },
    })
      .then((dataUrl) => {
        if (active) setQrDataUrl(dataUrl)
      })
      .catch(() => {
        if (active) setQrDataUrl('')
      })
    return () => {
      active = false
    }
  }, [qrUrl])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(qrUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard failure
    }
  }

  function handleDownload() {
    if (!qrDataUrl) return
    const link = document.createElement('a')
    link.href = qrDataUrl
    link.download = `Sticker-QR-${store.coolerId}-${targetRole}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="max-h-[94vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Top bar (hidden when printing) */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 print:hidden">
          <div>
            <h2 id="qr-modal-title" className="text-sm font-bold text-slate-900">
              Sticker QR para Cámara Fría
            </h2>
            <p className="text-xs text-slate-500">
              Listo para escanear en celular o imprimir para el enfriador
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana QR"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          {/* Mode tabs */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 print:hidden">
            <button
              type="button"
              onClick={() => setTargetRole('pulpero')}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                targetRole === 'pulpero'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              QR Pulpero (Pedido)
            </button>
            <button
              type="button"
              onClick={() => setTargetRole('agente')}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                targetRole === 'agente'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              QR Agente (Reposición)
            </button>
          </div>

          {/* Printable Sticker Design */}
          <div className="mt-4 overflow-hidden rounded-3xl border-2 border-emerald-600 bg-white text-center shadow-sm">
            <div className="bg-gradient-to-r from-[#16467A] to-[#0F9D58] px-4 py-3 text-white">
              <div className="flex items-center justify-center gap-2">
                <DosPinosLogo className="h-8 w-8 shrink-0" />
                <div className="text-left">
                  <p className="text-[11px] font-bold tracking-wider uppercase opacity-90">
                    {store.coolerLabel}
                  </p>
                  <p className="text-sm font-extrabold leading-tight">{store.name}</p>
                </div>
              </div>
            </div>

            <div className="p-5">
              <p className="text-xs font-bold text-[#16467A]">
                {targetRole === 'pulpero'
                  ? 'Escanea para ver inventario y pedir faltantes'
                  : 'Escanea para ver lista de reposición y rellenar cámara'}
              </p>

              <div className="mx-auto mt-3 flex h-56 w-56 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 shadow-inner">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt={`Sticker QR ${store.name}`}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>

              <p className="mt-3 text-[11px] font-semibold text-slate-700">
                {store.routeCode} · {STUDIO_CONFIG.portalName} {store.abastecidosAccount}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                {STUDIO_CONFIG.studioName} · {STUDIO_CONFIG.whatsappDisplay}
              </p>
            </div>
          </div>

          {/* Editable base URL for LAN Wi-Fi or production domain */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3 print:hidden">
            <label
              htmlFor="qr-base-url"
              className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700"
            >
              <Globe className="h-3.5 w-3.5 text-[#16467A]" />
              Dirección web del QR (Wi-Fi local o dominio publicado)
            </label>
            <input
              id="qr-base-url"
              type="url"
              value={qrBaseUrl}
              onChange={(e) => onChangeQrBaseUrl(e.target.value)}
              placeholder="https://tu-sitio.vercel.app"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 outline-none focus:border-[#16467A]"
            />
            <p className="mt-1 text-[10px] text-slate-500">
              Para escanear desde tu celular en casa, ambos dispositivos deben estar en el mismo Wi-Fi (o usar el enlace público al publicar).
            </p>
          </div>

          {/* Action buttons */}
          <div className="mt-4 grid grid-cols-3 gap-2 print:hidden">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Download className="h-3.5 w-3.5" />
              PNG
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#0F4C81] px-2.5 py-2.5 text-xs font-bold text-white hover:bg-[#0B3B66]"
            >
              <Printer className="h-3.5 w-3.5" />
              Imprimir
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
