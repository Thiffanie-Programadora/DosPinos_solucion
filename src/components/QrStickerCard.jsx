import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Check, Copy, Download, Maximize2, QrCode, Smartphone } from 'lucide-react'
import { buildCoolerQrUrl } from '../utils/storage'

export default function QrStickerCard({ store, qrBaseUrl, onOpenModal }) {
  const [targetRole, setTargetRole] = useState('pulpero')
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [copied, setCopied] = useState(false)

  const qrUrl = buildCoolerQrUrl(qrBaseUrl, store.id, targetRole)

  useEffect(() => {
    let active = true
    QRCode.toDataURL(qrUrl, {
      width: 280,
      margin: 1,
      errorCorrectionLevel: 'M',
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

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(qrUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard failure
    }
  }

  function handleDownloadPng() {
    if (!qrDataUrl) return
    const link = document.createElement('a')
    link.href = qrDataUrl
    link.download = `QR-${store.coolerId}-${store.id}-${targetRole}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <section className="rounded-[1.5rem] border border-slate-200/90 bg-white p-5 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.14)] sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#16467A] text-white">
            <QrCode className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Código QR · Cámara #{store.coolerId}
            </h2>
            <p className="text-[11px] text-slate-500">
              Escanea desde el celular para abrir inventario y reposición
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenModal(targetRole)}
          title="Ampliar e imprimir sticker QR"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <Maximize2 className="h-3 w-3" />
          Sticker
        </button>
      </div>

      {/* Role target selector for QR */}
      <div className="mt-3.5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setTargetRole('pulpero')}
          className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
            targetRole === 'pulpero'
              ? 'bg-white text-slate-900 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          QR Pulpero
        </button>
        <button
          type="button"
          onClick={() => setTargetRole('agente')}
          className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
            targetRole === 'agente'
              ? 'bg-white text-slate-900 shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          QR Agente (Ruta)
        </button>
      </div>

      {/* Scannable QR image + instructions */}
      <div className="mt-4 flex flex-col items-center gap-3.5 sm:flex-row">
        <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-2xl border-2 border-emerald-500/30 bg-white p-2 shadow-xs">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`Código QR para ${store.name} (${targetRole})`}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
          )}
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">
            <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
            {targetRole === 'pulpero'
              ? 'Puerta de la cámara fría'
              : 'Llegada del agente de ruta'}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            {targetRole === 'pulpero'
              ? 'El comercio escanea este QR para ver existencias y enviar faltantes al instante.'
              : 'Al llegar, el agente escanea y ve exactamente cuántos productos debe dejar y rellenar.'}
          </p>

          <p className="mt-2 truncate rounded-lg bg-slate-50 px-2 py-1 font-mono text-[10px] text-slate-500">
            {qrUrl}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  Enlace copiado
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copiar enlace
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <Download className="h-3 w-3" />
              Descargar PNG
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
