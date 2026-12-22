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
      badgeClass: 'bg-red-50 text-red-700 border-red-200',
      barClass: 'bg-red-500',
    }
  }

  if (stock < minStock) {
    return {
      key: 'low',
      label: 'Stock bajo',
      isLow: true,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      barClass: 'bg-amber-500',
    }
  }

  return {
    key: 'ok',
    label: 'Óptimo',
    isLow: false,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-600',
  }
}
