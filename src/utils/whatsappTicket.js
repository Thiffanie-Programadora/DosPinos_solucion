import { STUDIO_CONFIG } from '../data/mockStores'
import { formatColones } from './formatters'

export function generateOrderId(coolerId) {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const rand = String(Math.floor(1000 + Math.random() * 9000))
  return `${coolerId}-${y}${m}${d}-${rand}`
}

export function buildTicketPayload({ store, items, validationMethod, validationValue }) {
  const orderId = generateOrderId(store.coolerId)
  const createdAt = new Date().toISOString()
  const totalUnits = items.reduce((sum, item) => sum + item.qty, 0)
  const estimatedTotal = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0)

  const itemLines = items
    .map(
      (item, index) =>
        `${index + 1}. ${item.name} (${item.presentation}) · x${item.qty} u. — ${formatColones(
          item.qty * item.unitPrice,
        )}`,
    )
    .join('\n')

  const validationText =
    validationMethod === 'pin'
      ? `PIN verificado (****)`
      : `Teléfono autorizado (${validationValue})`

  const message = [
    `🧊 *TICKET DE REPOSICIÓN · CÁMARA FRÍA QR*`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `🆔 *Orden:* ${orderId}`,
    `🏪 *Pulpería:* ${store.name}`,
    `❄️ *Equipo:* ${store.coolerLabel} (${store.routeCode})`,
    `🔗 *Cuenta ${STUDIO_CONFIG.portalName}:* ${store.abastecidosAccount}`,
    `📌 *Estado:* Pendiente de validación`,
    `🔐 *Seguridad:* ${validationText}`,
    ``,
    `📦 *Detalle de faltantes solicitados:*`,
    itemLines,
    ``,
    `📊 *Total unidades:* ${totalUnits} u.`,
    `💰 *Total estimado:* ${formatColones(estimatedTotal)}`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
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
