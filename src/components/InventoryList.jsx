import { PackageSearch } from 'lucide-react'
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
}) {
  const lowCount = inventory.filter(
    (item) => getStockStatus(item.stock, item.minStock).isLow,
  ).length

  const orderedCount = inventory.filter((item) => (draftOrder[item.id] || 0) > 0).length

  const filteredItems = inventory.filter((item) => {
    if (filter === 'low') {
      return getStockStatus(item.stock, item.minStock).isLow
    }
    if (filter === 'ordered') {
      return (draftOrder[item.id] || 0) > 0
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
    <section className="mx-3.5 mt-3">
      {/* Filter pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {filterOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChangeFilter(opt.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              filter === opt.id
                ? 'bg-emerald-800 text-white shadow-2xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:text-emerald-800'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Product cards */}
      {filteredItems.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center">
          <PackageSearch className="mx-auto h-7 w-7 text-slate-400" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            No hay productos en esta vista
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Cambia el filtro para revisar todo el inventario de la cámara fría.
          </p>
        </div>
      ) : (
        <div className="mt-2.5 space-y-2.5">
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
