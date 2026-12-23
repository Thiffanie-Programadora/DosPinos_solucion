import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import AppHeader from './components/AppHeader'
import CoolerPanel from './components/CoolerPanel'
import QrModal from './components/QrModal'
import RecentTickets from './components/RecentTickets'
import SecurityTicketModal from './components/SecurityTicketModal'
import SecurityValidationCard from './components/SecurityValidationCard'
import WhatsAppTicketCard from './components/WhatsAppTicketCard'
import { MOCK_STORES, STUDIO_CONFIG } from './data/mockStores'
import { getStockStatus } from './utils/formatters'
import {
  getDefaultQrBaseUrl,
  getRoleFromUrl,
  getStoreIdFromUrl,
  loadStoreState,
  resetStoreState,
  saveStoreState,
  syncUrlParams,
} from './utils/storage'
import { buildTicketPayload } from './utils/whatsappTicket'

export default function App() {
  const [storesMap, setStoresMap] = useState(() => loadStoreState())
  const [activeStoreId, setActiveStoreId] = useState(() => getStoreIdFromUrl())
  const [role, setRole] = useState(() => getRoleFromUrl())
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [qrModalRole, setQrModalRole] = useState(null)
  const [qrBaseUrl, setQrBaseUrl] = useState(() => getDefaultQrBaseUrl())
  const [verifiedTicket, setVerifiedTicket] = useState(null)
  const [highlightSecurity, setHighlightSecurity] = useState(false)
  const [toast, setToast] = useState('')

  const activeStore = storesMap[activeStoreId] || Object.values(storesMap)[0]

  useEffect(() => {
    saveStoreState(storesMap)
  }, [storesMap])

  useEffect(() => {
    syncUrlParams(activeStoreId, role)
  }, [activeStoreId, role])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!highlightSecurity) return undefined
    const timer = window.setTimeout(() => setHighlightSecurity(false), 1800)
    return () => window.clearTimeout(timer)
  }, [highlightSecurity])

  const selectedItems = useMemo(() => {
    return activeStore.inventory
      .filter((item) => (activeStore.draftOrder[item.id] || 0) > 0)
      .map((item) => ({
        ...item,
        qty: activeStore.draftOrder[item.id],
      }))
  }, [activeStore])

  const totalUnits = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.qty, 0),
    [selectedItems],
  )

  const estimatedTotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0),
    [selectedItems],
  )

  const lowStockCount = useMemo(
    () =>
      activeStore.inventory.filter(
        (item) => getStockStatus(item.stock, item.minStock).isLow,
      ).length,
    [activeStore.inventory],
  )

  function showToast(message) {
    setToast(message)
  }

  function handleSelectStore(storeId) {
    setActiveStoreId(storeId)
    setActiveCategory('Todos')
    setVerifiedTicket(null)
    setIsModalOpen(false)
  }

  function handleChangeOrderQty(productId, nextQty) {
    setVerifiedTicket(null)
    setStoresMap((prev) => {
      const store = prev[activeStoreId]
      const nextDraft = { ...store.draftOrder }
      if (nextQty <= 0) {
        delete nextDraft[productId]
      } else {
        nextDraft[productId] = nextQty
      }
      return {
        ...prev,
        [activeStoreId]: {
          ...store,
          draftOrder: nextDraft,
        },
      }
    })
  }

  function handleChangeLiveStock(productId, nextStock) {
    setStoresMap((prev) => {
      const store = prev[activeStoreId]
      const updatedInventory = store.inventory.map((item) =>
        item.id === productId ? { ...item, stock: Math.max(0, nextStock) } : item,
      )
      return {
        ...prev,
        [activeStoreId]: {
          ...store,
          inventory: updatedInventory,
        },
      }
    })
  }

  function handleSuggestMissing() {
    setVerifiedTicket(null)
    setStoresMap((prev) => {
      const store = prev[activeStoreId]
      const nextDraft = { ...store.draftOrder }
      let count = 0

      for (const item of store.inventory) {
        const status = getStockStatus(item.stock, item.minStock)
        const gap = Math.max(0, item.targetStock - item.stock)
        if (status.isLow && gap > 0) {
          nextDraft[item.id] = gap
          count += 1
        }
      }

      if (count > 0) {
        showToast(`Cantidades sugeridas cargadas para ${count} productos.`)
      }

      return {
        ...prev,
        [activeStoreId]: {
          ...store,
          draftOrder: nextDraft,
        },
      }
    })
  }

  function handleClearDraft() {
    setVerifiedTicket(null)
    setStoresMap((prev) => ({
      ...prev,
      [activeStoreId]: {
        ...prev[activeStoreId],
        draftOrder: {},
      },
    }))
    showToast('Pedido vaciado.')
  }

  function handleRecordVisit() {
    setStoresMap((prev) => ({
      ...prev,
      [activeStoreId]: {
        ...prev[activeStoreId],
        lastVisit: new Date().toISOString(),
        inventory: prev[activeStoreId].inventory.map((item) => ({
          ...item,
          lastVisitStock: item.stock,
        })),
      },
    }))
    showToast('Visita del agente registrada correctamente.')
  }

  function handleApplyAgentRefill(refillPlan) {
    const qtyById = Object.fromEntries(
      refillPlan.map((entry) => [entry.id, entry.qtyToDrop]),
    )
    const totalDelivered = refillPlan.reduce((sum, entry) => sum + entry.qtyToDrop, 0)

    setVerifiedTicket(null)
    setStoresMap((prev) => {
      const store = prev[activeStoreId]
      const updatedInventory = store.inventory.map((item) => {
        const added = qtyById[item.id] || 0
        const nextStock = item.stock + added
        return {
          ...item,
          stock: nextStock,
          lastVisitStock: nextStock,
        }
      })

      return {
        ...prev,
        [activeStoreId]: {
          ...store,
          lastVisit: new Date().toISOString(),
          inventory: updatedInventory,
          draftOrder: {},
        },
      }
    })

    showToast(`Entrega aplicada: +${totalDelivered} unidades rellenadas en cámara fría.`)
  }

  function handleResetInventory() {
    const fresh = resetStoreState()
    setStoresMap(fresh)
    setActiveCategory('Todos')
    setVerifiedTicket(null)
    setIsModalOpen(false)
    showToast('Inventario restablecido a los valores iniciales.')
  }

  function handleTicketCreated(ticket) {
    setVerifiedTicket(ticket)
    setStoresMap((prev) => {
      const store = prev[activeStoreId]
      return {
        ...prev,
        [activeStoreId]: {
          ...store,
          recentTickets: [ticket, ...(store.recentTickets || [])].slice(0, 5),
        },
      }
    })
    showToast(`Ticket ${ticket.orderId} verificado y listo para WhatsApp.`)
  }

  function handleInlineSecurityValidated({ method, value }) {
    const payload = buildTicketPayload({
      store: activeStore,
      items: selectedItems,
      validationMethod: method,
      validationValue: value,
    })
    handleTicketCreated(payload)
  }

  function handleRequestSendTicket() {
    if (totalUnits === 0) return
    setIsModalOpen(true)
  }

  function handlePromptSecurityCard() {
    if (window.innerWidth < 1024) {
      setIsModalOpen(true)
      return
    }
    setHighlightSecurity(true)
    const el = document.getElementById('validacion-seguridad')
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  function handleQuickFilterLowStock() {
    setActiveCategory('Stock bajo')
    const el = document.getElementById('inventario-camara')
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900">
      <AppHeader
        activeStore={activeStore}
        activeStoreId={activeStoreId}
        lowStockCount={lowStockCount}
        totalUnits={totalUnits}
        estimatedTotal={estimatedTotal}
        onSelectStore={handleSelectStore}
        onResetInventory={handleResetInventory}
        onOpenQrModal={(initialRole) => setQrModalRole(initialRole)}
        onQuickFilterLowStock={handleQuickFilterLowStock}
      />

      {/* Main responsive 2-column business workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6 print:hidden">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left: Interactive Cooler Inventory Panel */}
          <div className="lg:col-span-8">
            <CoolerPanel
              store={activeStore}
              role={role}
              onChangeRole={setRole}
              activeCategory={activeCategory}
              onChangeCategory={setActiveCategory}
              selectedItems={selectedItems}
              totalUnits={totalUnits}
              onChangeOrderQty={handleChangeOrderQty}
              onChangeLiveStock={handleChangeLiveStock}
              onSuggestMissing={handleSuggestMissing}
              onClearDraft={handleClearDraft}
              onRecordVisit={handleRecordVisit}
              onApplyAgentRefill={handleApplyAgentRefill}
              onRequestSendTicket={handleRequestSendTicket}
            />
          </div>

          {/* Right: Live Ticket Summary + Security Validation + History */}
          <aside className="space-y-5 lg:sticky lg:top-6 lg:col-span-4">
            <WhatsAppTicketCard
              store={activeStore}
              selectedItems={selectedItems}
              totalUnits={totalUnits}
              estimatedTotal={estimatedTotal}
              verifiedTicket={verifiedTicket}
              onPromptSecurity={handlePromptSecurityCard}
              onRemoveItem={(productId) => handleChangeOrderQty(productId, 0)}
            />

            <SecurityValidationCard
              key={activeStoreId}
              store={activeStore}
              totalUnits={totalUnits}
              highlighted={highlightSecurity}
              isVerified={Boolean(verifiedTicket)}
              onValidated={handleInlineSecurityValidated}
            />

            <RecentTickets tickets={activeStore.recentTickets} />
          </aside>
        </div>
      </main>

      {/* Studio Footer */}
      <footer className="border-t border-slate-200/80 bg-white print:hidden">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <div>
            <a
              href={`https://wa.me/${STUDIO_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-extrabold tracking-tight text-slate-900 transition hover:text-[#16467A] sm:text-base"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              <span>
                {STUDIO_CONFIG.studioName} · {STUDIO_CONFIG.whatsappDisplay}
              </span>
            </a>
            <p className="mt-0.5 text-xs text-slate-500">
              {STUDIO_CONFIG.studioTagline} · {STUDIO_CONFIG.disclaimer}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {MOCK_STORES.map((store) => (
              <button
                key={store.id}
                type="button"
                onClick={() => handleSelectStore(store.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  store.id === activeStoreId
                    ? 'bg-[#16467A] text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                }`}
              >
                {store.name}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 right-4 z-50 flex max-w-sm items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-xl print:hidden"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Security lock modal triggered from "Enviar ticket (N unidades)" */}
      {isModalOpen && (
        <SecurityTicketModal
          store={activeStore}
          selectedItems={selectedItems}
          onClose={() => setIsModalOpen(false)}
          onTicketCreated={handleTicketCreated}
        />
      )}

      {/* Printable / Scannable QR Sticker Modal */}
      {qrModalRole && (
        <QrModal
          store={activeStore}
          initialRole={qrModalRole}
          qrBaseUrl={qrBaseUrl}
          onChangeQrBaseUrl={setQrBaseUrl}
          onClose={() => setQrModalRole(null)}
        />
      )}
    </div>
  )
}
