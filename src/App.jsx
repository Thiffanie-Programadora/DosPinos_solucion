import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, QrCode } from 'lucide-react'
import AppHeader from './components/AppHeader'
import InventoryList from './components/InventoryList'
import OrderBar from './components/OrderBar'
import RecentTickets from './components/RecentTickets'
import RoleSwitcher from './components/RoleSwitcher'
import SecurityTicketModal from './components/SecurityTicketModal'
import StoreOverview from './components/StoreOverview'
import { STUDIO_CONFIG } from './data/mockStores'
import { getStockStatus } from './utils/formatters'
import {
  getStoreIdFromUrl,
  loadDemoState,
  resetDemoState,
  saveDemoState,
  syncStoreIdToUrl,
} from './utils/storage'

export default function App() {
  const [storesMap, setStoresMap] = useState(() => loadDemoState())
  const [activeStoreId, setActiveStoreId] = useState(() => getStoreIdFromUrl())
  const [role, setRole] = useState('pulpero')
  const [filter, setFilter] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toast, setToast] = useState('')

  const activeStore = storesMap[activeStoreId] || Object.values(storesMap)[0]

  useEffect(() => {
    saveDemoState(storesMap)
  }, [storesMap])

  useEffect(() => {
    syncStoreIdToUrl(activeStoreId)
  }, [activeStoreId])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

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
    setFilter('all')
    setIsModalOpen(false)
  }

  function handleChangeRole(nextRole) {
    setRole(nextRole)
    if (nextRole === 'agente' && filter === 'ordered') {
      setFilter('all')
    }
  }

  function handleChangeOrderQty(productId, nextQty) {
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
    setStoresMap((prev) => {
      const store = prev[activeStoreId]
      const nextDraft = { ...store.draftOrder }
      let addedCount = 0

      for (const item of store.inventory) {
        const status = getStockStatus(item.stock, item.minStock)
        const gap = Math.max(0, item.targetStock - item.stock)
        if (status.isLow && gap > 0) {
          nextDraft[item.id] = gap
          addedCount += 1
        }
      }

      if (addedCount > 0) {
        showToast(`Se sugirieron cantidades para ${addedCount} productos con stock bajo.`)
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
    setStoresMap((prev) => ({
      ...prev,
      [activeStoreId]: {
        ...prev[activeStoreId],
        draftOrder: {},
      },
    }))
    showToast('Borrador de pedido limpiado.')
  }

  function handleRecordVisit() {
    setStoresMap((prev) => ({
      ...prev,
      [activeStoreId]: {
        ...prev[activeStoreId],
        lastVisit: new Date().toISOString(),
      },
    }))
    showToast('Visita del agente registrada y guardada en localStorage.')
  }

  function handleResetDemo() {
    const fresh = resetDemoState()
    setStoresMap(fresh)
    setFilter('all')
    setIsModalOpen(false)
    showToast('Demo reiniciada a valores iniciales.')
  }

  function handleTicketCreated(ticket) {
    setStoresMap((prev) => {
      const store = prev[activeStoreId]
      return {
        ...prev,
        [activeStoreId]: {
          ...store,
          draftOrder: {},
          recentTickets: [ticket, ...(store.recentTickets || [])].slice(0, 5),
        },
      }
    })
    showToast(`Ticket ${ticket.orderId} creado (${ticket.status}).`)
  }

  return (
    <div className="min-h-dvh bg-[#e7f0ea] sm:px-4 sm:py-6">
      {/* Desktop framing note */}
      <div className="mx-auto mb-3 hidden max-w-[440px] items-center justify-between px-1 text-xs text-emerald-950/75 sm:flex">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <QrCode className="h-3.5 w-3.5 text-emerald-700" />
          Vista móvil · Cámara Fría QR
        </span>
        <span>{STUDIO_CONFIG.disclaimer}</span>
      </div>

      {/* Responsive mobile-first container (phone frame on desktop, full-width on mobile) */}
      <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col bg-slate-50 sm:min-h-[820px] sm:overflow-hidden sm:rounded-[2rem] sm:border sm:border-emerald-900/15 sm:shadow-[0_24px_60px_-20px_rgba(6,78,59,0.28)]">
        <AppHeader
          activeStoreId={activeStoreId}
          onSelectStore={handleSelectStore}
          onResetDemo={handleResetDemo}
        />

        <main className="flex-1 pb-6">
          <StoreOverview store={activeStore} draftUnitsCount={totalUnits} />

          <RoleSwitcher
            role={role}
            onChangeRole={handleChangeRole}
            onSuggestMissing={handleSuggestMissing}
            onClearDraft={handleClearDraft}
            hasDraft={totalUnits > 0}
            onRecordVisit={handleRecordVisit}
            lowStockCount={lowStockCount}
          />

          <InventoryList
            inventory={activeStore.inventory}
            draftOrder={activeStore.draftOrder}
            role={role}
            filter={filter}
            onChangeFilter={setFilter}
            onChangeOrderQty={handleChangeOrderQty}
            onChangeLiveStock={handleChangeLiveStock}
          />

          <RecentTickets tickets={activeStore.recentTickets} />

          {/* Footer disclaimer */}
          <footer className="mx-3.5 mt-4 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-3 text-center text-[11px] leading-relaxed text-slate-500">
            <p className="font-semibold text-slate-700">{STUDIO_CONFIG.disclaimer}</p>
            <p className="mt-0.5">
              Prototipo complementario para reposición rápida por QR; los pedidos quedan{' '}
              <strong>Pendientes de validación</strong> y no reemplazan el portal oficial{' '}
              {STUDIO_CONFIG.portalName}.
            </p>
          </footer>
        </main>

        <OrderBar
          role={role}
          selectedItemsCount={selectedItems.length}
          totalUnits={totalUnits}
          estimatedTotal={estimatedTotal}
          onOpenSubmitModal={() => setIsModalOpen(true)}
          onSwitchToPulpero={() => handleChangeRole('pulpero')}
        />
      </div>

      {/* Toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-[400px] -translate-x-1/2 items-center gap-2 rounded-xl bg-emerald-950 px-3.5 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Security lock + WhatsApp ticket modal */}
      {isModalOpen && (
        <SecurityTicketModal
          store={activeStore}
          selectedItems={selectedItems}
          onClose={() => setIsModalOpen(false)}
          onTicketCreated={handleTicketCreated}
        />
      )}
    </div>
  )
}
