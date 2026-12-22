import { useState } from 'react'
import { Package } from 'lucide-react'

function resolveAssetPath(src) {
  if (!src) return ''
  if (/^https?:\/\//i.test(src) || src.startsWith('data:')) return src
  const base = import.meta.env.BASE_URL || './'
  const cleanSrc = src.replace(/^\/+/, '')
  return `${base.replace(/\/?$/, '/')}${cleanSrc}`
}

export default function ProductThumb({ src, alt }) {
  const [hasError, setHasError] = useState(false)
  const resolvedSrc = resolveAssetPath(src)

  return (
    <div className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white p-1 shadow-2xs sm:h-18 sm:w-16">
      {!hasError && resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <Package className="h-6 w-6 text-slate-300" />
      )}
    </div>
  )
}
