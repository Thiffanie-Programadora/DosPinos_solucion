export function formatColones(amount) {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return `₡${new Intl.NumberFormat('es-CR', {
    maximumFractionDigits: 0,
  }).format(safeAmount)}`
}

export function formatRelativeVisit(isoDate) {
  if (!isoDate) return 'Sin registro'
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'Sin registro'

  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMs < 1000 * 60 * 60) {
    return 'Hoy (recién actualizada)'
  }
  if (diffDays <= 0) {
    return `Hoy · hace ${Math.max(1, diffHours)} h`
  }
  if (diffDays === 1) {
    return 'Hace 1 día'
  }
  if (diffDays <= 14) {
    return `Hace ${diffDays} días`
  }

  return new Intl.DateTimeFormat('es-CR', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export function formatVisitDate(isoDate) {
  if (!isoDate) return 'Sin registro'
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'Sin registro'

  return new Intl.DateTimeFormat('es-CR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

export function normalizePhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('506')) {
    return digits.slice(3)
  }
  return digits
}

export function getStockStatus(stock, minStock) {
  if (stock < minStock) {
    return {
      key: 'low',
      label: 'Stock bajo',
      isLow: true,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      textClass: 'text-amber-600',
    }
  }

  return {
    key: 'ok',
    label: 'Stock OK',
    isLow: false,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    textClass: 'text-emerald-600',
  }
}
