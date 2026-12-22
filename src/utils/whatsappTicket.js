import { STUDIO_CONFIG } from '../data/mockStores'
import { formatColones } from './formatters'

export function generateOrderId(coolerId) {
  const now = new Date()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const rand = String(Math.floor(100 + Math.random() * 900))
  return `#${coolerId}-${m}${d}${rand}`
}

export function buildTicketPayload({
  store,
  items,
  validationMethod,
  validationValue,
  orderIdOverride,
}) {
  const orderId = orderIdOverride || generateOrderId(store.coolerId)
  const createdAt = new Date().toISOString()
  const totalUnits = items.reduce((sum, item) => sum + item.qty, 0)
  const estimatedTotal = items.reduce(
    (sum, item) => sum + item.qty * item.unitPrice,
    0,
  )

  const itemLines = items
    .map(
      (item) =>
        `• ${item.qty} u. ${item.name} [${item.presentation}] (${formatColones(
          item.qty * item.unitPrice,
        )})`,
    )
    .join('\n')

  const validationText =
    validationMethod === 'pin'
      ? 'PIN verificado ✓'
      : `Teléfono autorizado (${validationValue}) ✓`

  const message = [
    `*WhatsApp · Ticket de Pedido*`,
    `Orden ${orderId} · ${store.name}`,
    `Cámara Fría: #${store.coolerId} (${store.routeCode})`,
    `Cuenta ${STUDIO_CONFIG.portalName}: ${store.abastecidosAccount}`,
    `Estado: Pendiente de validación`,
    ``,
    itemLines,
    ``,
    `*Total pedido: ${totalUnits} unidades*`,
    `*Total estimado: ${formatColones(estimatedTotal)}*`,
    `Seguridad: ${validationText}`,
    ``,
    `_${STUDIO_CONFIG.disclaimer}_`,
  ].join('\n')

  const whatsappUrl = `https://wa.me/${STUDIO_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    message,
  )}`

  return {
    orderId,
    createdAt,
    status: 'Pendiente de validación',
    validationText,
    totalUnits,
    estimatedTotal,
    items,
    message,
    whatsappUrl,
  }
}
