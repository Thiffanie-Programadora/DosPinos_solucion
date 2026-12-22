export default function ProductThumb({ type }) {
  if (type === 'milk') {
    return (
      <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50/80 ring-1 ring-sky-100">
        <svg viewBox="0 0 48 56" className="h-11 w-9" aria-hidden="true">
          <path d="M14 14L24 7L34 14H14Z" fill="#0F4C81" />
          <rect x="13" y="14" width="22" height="35" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="13" y="14" width="22" height="12" fill="#1D6FA5" />
          <path d="M13 30C18 28 28 33 35 29V49H13V30Z" fill="#E0F2FE" />
          <circle cx="24" cy="20" r="3" fill="#FFFFFF" opacity="0.9" />
          <rect x="17" y="34" width="14" height="3" rx="1.5" fill="#0F4C81" opacity="0.7" />
          <rect x="19" y="39" width="10" height="2.5" rx="1.25" fill="#64748B" opacity="0.5" />
        </svg>
      </div>
    )
  }

  if (type === 'natilla') {
    return (
      <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50/80 ring-1 ring-amber-100">
        <svg viewBox="0 0 48 56" className="h-11 w-9" aria-hidden="true">
          <rect x="8" y="16" width="32" height="6" rx="3" fill="#D97706" />
          <path d="M11 22H37L34 45C33.7 47.3 31.8 49 29.5 49H18.5C16.2 49 14.3 47.3 14 45L11 22Z" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
          <rect x="13" y="29" width="22" height="10" rx="2" fill="#FFFFFF" />
          <rect x="17" y="32" width="14" height="3" rx="1.5" fill="#B45309" />
          <rect x="19" y="36.5" width="10" height="2" rx="1" fill="#D97706" opacity="0.6" />
        </svg>
      </div>
    )
  }

  if (type === 'cheese') {
    return (
      <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50/80 ring-1 ring-emerald-100">
        <svg viewBox="0 0 48 56" className="h-11 w-9" aria-hidden="true">
          <rect x="8" y="14" width="32" height="28" rx="5" fill="#FFFFFF" stroke="#10B981" strokeWidth="1.5" />
          <rect x="8" y="14" width="32" height="9" rx="4" fill="#059669" />
          <rect x="13" y="27" width="22" height="10" rx="2" fill="#ECFDF5" />
          <rect x="16" y="30" width="16" height="3" rx="1.5" fill="#047857" />
          <circle cx="33" cy="18.5" r="2" fill="#A7F3D0" />
        </svg>
      </div>
    )
  }

  if (type === 'yogurt') {
    return (
      <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50/80 ring-1 ring-rose-100">
        <svg viewBox="0 0 48 56" className="h-11 w-9" aria-hidden="true">
          <rect x="19" y="7" width="10" height="5" rx="2" fill="#E11D48" />
          <path d="M18 12H30L33 21V46C33 48.2 31.2 50 29 50H19C16.8 50 15 48.2 15 46V21L18 12Z" fill="#FFF1F2" stroke="#FDA4AF" strokeWidth="1.5" />
          <rect x="15" y="25" width="18" height="14" fill="#F43F5E" opacity="0.88" />
          <circle cx="24" cy="32" r="4" fill="#FFE4E6" />
          <circle cx="24" cy="32" r="2" fill="#E11D48" />
        </svg>
      </div>
    )
  }

  return (
    <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50/80 ring-1 ring-amber-100">
      <svg viewBox="0 0 48 56" className="h-11 w-9" aria-hidden="true">
        <rect x="14" y="12" width="20" height="36" rx="4" fill="#78350F" />
        <rect x="14" y="22" width="20" height="14" fill="#FEF3C7" />
        <rect x="18" y="26" width="12" height="3" rx="1.5" fill="#78350F" />
        <rect x="20" y="31" width="8" height="2" rx="1" fill="#B45309" />
      </svg>
    </div>
  )
}
