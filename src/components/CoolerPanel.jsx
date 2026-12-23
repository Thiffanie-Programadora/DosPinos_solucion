import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  PackageCheck,
  PackageSearch,
  Search,
  ShoppingBasket,
  Sparkles,
  Trash2,
  Truck,
} from 'lucide-react'
import { getStockStatus } from '../utils/formatters'
import ProductCard from './ProductCard'

export default function CoolerPanel({
  store,
  role,
  onChangeRole,
  activeCategory,
  onChangeCategory,
  selectedItems,
  totalUnits,
  onChangeOrderQty,
  onChangeLiveStock,
  onSuggestMissing,
  onClearDraft,
  onRecordVisit,
  onApplyAgentRefill,
  onRequestSendTicket,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeSubcategory, setActiveSubcategory] = useState('Todas')

  const lowStockCount = store.inventory.filter(
    (item) => getStockStatus(item.stock, item.minStock).isLow,
  ).length

  const orderedCount = store.inventory.filter(
    (item) => (store.draftOrder[item.id] || 0) > 0,
  ).length

  const categories = useMemo(() => {
    const unique = Array.from(new Set(store.inventory.map((item) => item.category)))
    return ['Todos', 'Stock bajo', 'En pedido', ...unique]
  }, [store.inventory])

  const subcategories = useMemo(() => {
    if (
      activeCategory === 'Todos' ||
      activeCategory === 'Stock bajo' ||
      activeCategory === 'En pedido'
    ) {
      return []
    }
    const unique = Array.from(
      new Set(
        store.inventory
          .filter((item) => item.category === activeCategory)
          .map((item) => item.subcategory)
          .filter(Boolean),
      ),
    )
    return unique.length > 1 ? ['Todas', ...unique] : []
  }, [store.inventory, activeCategory])

  const effectiveSubcategory = subcategories.includes(activeSubcategory)
    ? activeSubcategory
    : 'Todas'

  const filteredInventory = useMemo(() => {
    return store.inventory.filter((item) => {
      if (activeCategory === 'Stock bajo') {
        if (!getStockStatus(item.stock, item.minStock).isLow) return false
      } else if (activeCategory === 'En pedido') {
        if ((store.draftOrder[item.id] || 0) <= 0) return false
      } else if (activeCategory !== 'Todos') {
        if (item.category !== activeCategory) return false
        if (
          effectiveSubcategory !== 'Todas' &&
          item.subcategory !== effectiveSubcategory
        ) {
          return false
        }
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        const haystack = [
          item.name,
          item.presentation,
          item.category,
          item.subcategory,
          item.sku,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [
    store.inventory,
    store.draftOrder,
    activeCategory,
    effectiveSubcategory,
    searchQuery,
  ])

  const agentRefillPlan =
    selectedItems.length > 0
      ? selectedItems.map((item) => ({
          id: item.id,
          name: item.name,
          presentation: item.presentation,
          qtyToDrop: item.qty,
        }))
      : store.inventory
          .filter((item) => item.targetStock > item.stock)
          .map((item) => ({
            id: item.id,
            name: item.name,
            presentation: item.presentation,
            qtyToDrop: item.targetStock - item.stock,
          }))

  const totalUnitsToDrop = agentRefillPlan.reduce(
    (sum, item) => sum + item.qtyToDrop,
    0,
  )

  return (
    <section
      id="inventario-camara"
      className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-[0_14px_40px_-20px_rgba(15,23,42,0.14)] sm:p-5"
    >
      {/* Top Row: Role toggle + contextual action */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Seleccionar rol"
          className="grid flex-1 grid-cols-2 rounded-2xl bg-slate-100 p-1 sm:max-w-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={role === 'pulpero'}
            onClick={() => onChangeRole('pulpero')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              role === 'pulpero'
                ? 'bg-gradient-to-r from-[#164E87] to-[#0F9D58] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShoppingBasket className="h-3.5 w-3.5" />
            <span>Pulpero</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={role === 'agente'}
            onClick={() => onChangeRole('agente')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              role === 'agente'
                ? 'bg-gradient-to-r from-[#164E87] to-[#0F9D58] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="h-3.5 w-3.5" />
            <span>Agente</span>
          </button>
        </div>

        {/* Search input on same row in desktop */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Buscar entre ${store.inventory.length} productos...`}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#16467A] focus:bg-white focus:ring-2 focus:ring-[#16467A]/10"
          />
        </div>
      </div>

      {/* Alert / Agent Refill Summary */}
      {role === 'pulpero' ? (
        <div
          className={`mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold ${
            lowStockCount > 0
              ? 'border-amber-200/90 bg-amber-50/80 text-amber-950'
              : 'border-emerald-200/80 bg-emerald-50/80 text-emerald-900'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {lowStockCount > 0 ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
            {lowStockCount > 0
              ? `${lowStockCount} ${
                  lowStockCount === 1
                    ? 'producto requiere reposición'
                    : 'productos requieren reposición'
                }`
              : 'Todos los productos con stock óptimo'}
          </span>

          <div className="flex items-center gap-1.5">
            {lowStockCount > 0 && (
              <button
                type="button"
                onClick={onSuggestMissing}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 shadow-2xs ring-1 ring-amber-300/80 transition hover:bg-amber-100/50"
              >
                <Sparkles className="h-3 w-3 text-amber-600" />
                Sugerir faltantes
              </button>
            )}
            {totalUnits > 0 && (
              <button
                type="button"
                onClick={onClearDraft}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-rose-200 hover:text-rose-700"
              >
                <Trash2 className="h-3 w-3" />
                Vaciar
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-3.5 rounded-2xl border border-sky-200/90 bg-sky-50/75 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PackageCheck className="h-4 w-4 text-[#16467A]" />
              <h3 className="text-xs font-extrabold text-[#16467A] uppercase">
                Guía de reposición para el agente
              </h3>
            </div>
            <span className="rounded-full bg-[#16467A] px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
              {totalUnitsToDrop > 0
                ? `Dejar ${totalUnitsToDrop} uds hoy`
                : 'Cámara llena'}
            </span>
          </div>

          {agentRefillPlan.length > 0 ? (
            <>
              <p className="mt-1.5 text-xs text-slate-600">
                {selectedItems.length > 0
                  ? 'Pedido solicitado por la pulpería con su presentación exacta:'
                  : 'Faltantes calculados para completar la capacidad óptima:'}
              </p>

              <ul className="mt-2.5 grid max-h-44 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {agentRefillPlan.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between rounded-xl bg-white px-2.5 py-1.5 text-xs ring-1 ring-sky-200/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">
                        {item.name}
                      </p>
                      <p className="truncate text-[10px] text-slate-500">
                        {item.presentation}
                      </p>
                    </div>
                    <strong className="ml-2 shrink-0 font-extrabold text-[#16467A] tabular-nums">
                      +{item.qtyToDrop} u.
                    </strong>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onApplyAgentRefill(agentRefillPlan)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F9D58] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#0B8A4B]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirmar entrega y rellenar ({totalUnitsToDrop} u.)
                </button>
                <button
                  type="button"
                  onClick={onRecordVisit}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Solo registrar visita
                </button>
              </div>
            </>
          ) : (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-600">
                La cámara fría ya se encuentra en su nivel óptimo.
              </p>
              <button
                type="button"
                onClick={onRecordVisit}
                className="inline-flex items-center gap-1 rounded-lg bg-[#16467A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#113761]"
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                Registrar visita hoy
              </button>
            </div>
          )}
        </div>
      )}

      {/* Clean single-line scrollable category tabs */}
      <div className="mt-3.5 flex items-center gap-1.5 overflow-x-auto pb-1.5">
        {categories.map((cat) => {
          const count =
            cat === 'Todos'
              ? store.inventory.length
              : cat === 'Stock bajo'
                ? lowStockCount
                : cat === 'En pedido'
                  ? orderedCount
                  : store.inventory.filter((i) => i.category === cat).length

          const label = cat.replace(/^\d+\.\s*/, '')

          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                onChangeCategory(cat)
                setActiveSubcategory('Todas')
              }}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                activeCategory === cat
                  ? 'bg-[#16467A] text-white shadow-xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-900'
              }`}
            >
              {label}{' '}
              <span
                className={`ml-0.5 text-[10px] ${
                  activeCategory === cat ? 'text-sky-200' : 'text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Subcategory pills when a category is selected */}
      {subcategories.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-50/90 p-2">
          {subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setActiveSubcategory(sub)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                effectiveSubcategory === sub
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Product rows */}
      {filteredInventory.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
          <PackageSearch className="mx-auto h-7 w-7 text-slate-400" />
          <p className="mt-2 text-xs font-bold text-slate-700">
            No encontramos productos con ese filtro
          </p>
          <button
            type="button"
            onClick={() => {
              onChangeCategory('Todos')
              setActiveSubcategory('Todas')
              setSearchQuery('')
            }}
            className="mt-2 text-xs font-semibold text-[#16467A] hover:underline"
          >
            Ver los {store.inventory.length} productos
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-2.5">
          {filteredInventory.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              role={role}
              orderQty={store.draftOrder[product.id] || 0}
              onChangeOrderQty={onChangeOrderQty}
              onChangeLiveStock={onChangeLiveStock}
            />
          ))}
        </div>
      )}

      {/* Sticky mobile/bottom CTA button */}
      <div className="sticky bottom-3 z-10 mt-5">
        {role === 'pulpero' ? (
          <button
            type="button"
            disabled={totalUnits === 0}
            onClick={onRequestSendTicket}
            className="w-full rounded-xl bg-gradient-to-r from-[#0F9D58] to-[#0B8A4B] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:shadow-none"
          >
            {totalUnits > 0
              ? `Enviar ticket (${totalUnits} ${
                  totalUnits === 1 ? 'unidad' : 'unidades'
                })`
              : 'Agrega unidades para enviar ticket'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onChangeRole('pulpero')}
            className="w-full rounded-xl bg-[#16467A] px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#113761]"
          >
            Listo · Volver a vista Pulpero
          </button>
        )}
      </div>
    </section>
  )
}
