export function formatColones(amount) {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return `₡${new Intl.NumberFormat('es-CR', {
    maximumFractionDigits: 0,
  }).format(safeAmount)}`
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
  const criticalThreshold = Math.max(2, Math.floor(minStock * 0.45))

  if (stock <= criticalThreshold) {
    return {
      key: 'critical',
      label: 'Crítico',
      isLow: true,
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/80',
      barClass: 'bg-rose-500',
    }
  }

  if (stock < minStock) {
    return {
      key: 'low',
      label: 'Stock bajo',
      isLow: true,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
      barClass: 'bg-amber-500',
    }
  }

  return {
    key: 'ok',
    label: 'Óptimo',
    isLow: false,
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200/80',
    barClass: 'bg-teal-600',
  }
}
