import { useMemo, useState } from 'react'
import { ClipboardCheck, PackageSearch, Search, Sparkles } from 'lucide-react'
import { getStockStatus } from '../utils/formatters'
import ProductCard from './ProductCard'

export default function InventoryList({
  inventory,
  draftOrder,
  role,
  filter,
  onChangeFilter,
  onChangeOrderQty,
  onChangeLiveStock,
  onSuggestMissing,
  onRecordVisit,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todas')

  const categories = useMemo(() => {
    const unique = Array.from(new Set(inventory.map((item) => item.category)))
    return ['Todas', ...unique]
  }, [inventory])

  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : 'Todas'

  const lowCount = inventory.filter(
    (item) => getStockStatus(item.stock, item.minStock).isLow,
  ).length

  const orderedCount = inventory.filter((item) => (draftOrder[item.id] || 0) > 0).length

  const filteredItems = inventory.filter((item) => {
    if (filter === 'low' && !getStockStatus(item.stock, item.minStock).isLow) {
      return false
    }
    if (filter === 'ordered' && (draftOrder[item.id] || 0) <= 0) {
      return false
    }
    if (activeCategory !== 'Todas' && item.category !== activeCategory) {
      return false
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      const matchesName = item.name.toLowerCase().includes(q)
      const matchesSku = item.sku.toLowerCase().includes(q)
      const matchesCat = item.category.toLowerCase().includes(q)
      if (!matchesName && !matchesSku && !matchesCat) return false
    }
    return true
  })

  const filterOptions = [
    { id: 'all', label: `Todos (${inventory.length})` },
    { id: 'low', label: `Stock bajo (${lowCount})` },
    ...(role === 'pulpero'
      ? [{ id: 'ordered', label: `En pedido (${orderedCount})` }]
      : []),
  ]

  return (
    <section>
      {/* Toolbar: heading, mode action, search, filters */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {role === 'pulpero'
                ? 'Inventario de cámara fría'
                : 'Actualización de visita en campo'}
            </h2>
            <p className="text-xs text-slate-500">
              {role === 'pulpero'
                ? 'Revisa existencias de la última visita y suma faltantes para reposición.'
                : 'Ajusta el stock físico dejado en cámara; los cambios se guardan automáticamente.'}
            </p>
          </div>

          {role === 'pulpero' ? (
            lowCount > 0 && (
              <button
                type="button"
                onClick={onSuggestMissing}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800 active:scale-[0.98]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Sugerir faltantes ({lowCount})
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={onRecordVisit}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 active:scale-[0.98]"
            >
              <ClipboardCheck className="h-3.5 w-3.5 text-teal-400" />
              Registrar visita hoy
            </button>
          )}
        </div>

        {/* Search + status filters */}
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar producto o SKU..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {filterOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeFilter(opt.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  filter === opt.id
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category pills */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 pt-3">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                activeCategory === cat
                  ? 'bg-teal-50 text-teal-800 ring-1 ring-teal-200'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive 2-column product grid */}
      {filteredItems.length === 0 ? (
        <div className="mt-4 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <PackageSearch className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2.5 text-sm font-bold text-slate-800">
            No encontramos productos con esos filtros
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Prueba limpiar la búsqueda o seleccionar la categoría “Todas”.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {filteredItems.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              role={role}
              orderQty={draftOrder[product.id] || 0}
              onChangeOrderQty={onChangeOrderQty}
              onChangeLiveStock={onChangeLiveStock}
            />
          ))}
        </div>
      )}
    </section>
  )
}
