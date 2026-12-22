import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import AppHeader from './components/AppHeader'
import InventoryList from './components/InventoryList'
import OrderBar from './components/OrderBar'
import OrderSidebar from './components/OrderSidebar'
import RecentTickets from './components/RecentTickets'
import RoleSwitcher from './components/RoleSwitcher'
import SecurityTicketModal from './components/SecurityTicketModal'
import StoreOverview from './components/StoreOverview'
import { MOCK_STORES, STUDIO_CONFIG } from './data/mockStores'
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
    <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900">
      <AppHeader
        activeStoreId={activeStoreId}
        onSelectStore={handleSelectStore}
        onResetDemo={handleResetDemo}
      />

      {/* Full-width responsive website main container */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pb-12">
        <StoreOverview
          store={activeStore}
          draftUnitsCount={totalUnits}
          roleSwitcher={<RoleSwitcher role={role} onChangeRole={handleChangeRole} />}
        />

        {/* Responsive 2-column workspace: Product Grid + Sticky Order Sidebar */}
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <InventoryList
              inventory={activeStore.inventory}
              draftOrder={activeStore.draftOrder}
              role={role}
              filter={filter}
              onChangeFilter={setFilter}
              onChangeOrderQty={handleChangeOrderQty}
              onChangeLiveStock={handleChangeLiveStock}
              onSuggestMissing={handleSuggestMissing}
              onRecordVisit={handleRecordVisit}
            />
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
            <OrderSidebar
              store={activeStore}
              role={role}
              selectedItems={selectedItems}
              totalUnits={totalUnits}
              estimatedTotal={estimatedTotal}
              lowStockCount={lowStockCount}
              onSuggestMissing={handleSuggestMissing}
              onClearDraft={handleClearDraft}
              onOpenSubmitModal={() => setIsModalOpen(true)}
              onRecordVisit={handleRecordVisit}
              onSwitchToPulpero={() => handleChangeRole('pulpero')}
              onChangeOrderQty={handleChangeOrderQty}
            />

            <RecentTickets tickets={activeStore.recentTickets} />
          </aside>
        </div>
      </main>

      {/* Clean website footer */}
      <footer className="border-t border-slate-200/80 bg-white pb-20 lg:pb-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold text-slate-900">
              {STUDIO_CONFIG.disclaimer}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Sitio web prototipo independiente diseñado por {STUDIO_CONFIG.studioName} como complemento ligero al portal {STUDIO_CONFIG.portalName}. Los tickets se envían con estado{' '}
              <strong>Pendiente de validación</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {MOCK_STORES.map((store) => (
              <button
                key={store.id}
                type="button"
                onClick={() => handleSelectStore(store.id)}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                  store.id === activeStoreId
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                ?store={store.id}
              </button>
            ))}
            <a
              href={`https://wa.me/${STUDIO_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp {STUDIO_CONFIG.whatsappDisplay}
            </a>
          </div>
        </div>
      </footer>

      {/* Sticky mobile bottom action bar */}
      <OrderBar
        role={role}
        selectedItemsCount={selectedItems.length}
        totalUnits={totalUnits}
        estimatedTotal={estimatedTotal}
        onOpenSubmitModal={() => setIsModalOpen(true)}
        onSwitchToPulpero={() => handleChangeRole('pulpero')}
      />

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-50 flex max-w-sm items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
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
