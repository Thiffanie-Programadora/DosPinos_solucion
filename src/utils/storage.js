import { DEFAULT_STORE_ID, MOCK_STORES } from '../data/mockStores'

const STORAGE_KEY = 'dospinos_solucion_state_v5'
const PUBLIC_PAGES_URL = 'https://thiffanie-programadora.github.io/DosPinos_solucion'

function buildInitialDraft(inventory) {
  const draft = {}
  for (const item of inventory) {
    if (item.initialOrderQty > 0) {
      draft[item.id] = item.initialOrderQty
    }
  }
  return draft
}

function cloneInitialState() {
  const storesMap = {}

  for (const store of MOCK_STORES) {
    storesMap[store.id] = {
      ...store,
      inventory: store.inventory.map((item) => ({ ...item })),
      security: {
        ...store.security,
        authorizedPhones: [...store.security.authorizedPhones],
        authorizedPhonesDisplay: [...store.security.authorizedPhonesDisplay],
      },
      draftOrder: buildInitialDraft(store.inventory),
      recentTickets: [],
    }
  }

  return storesMap
}

export function loadStoreState() {
  const fallback = cloneInitialState()

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback

    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return fallback

    const merged = {}
    for (const store of MOCK_STORES) {
      const saved = parsed[store.id]
      if (!saved || !Array.isArray(saved.inventory)) {
        merged[store.id] = fallback[store.id]
        continue
      }

      const fallbackById = Object.fromEntries(
        fallback[store.id].inventory.map((item) => [item.id, item]),
      )

      const mergedInventory = saved.inventory.map((savedItem) => {
        const base = fallbackById[savedItem.id]
        return base
          ? {
              ...base,
              ...savedItem,
              image: base.image,
            }
          : savedItem
      })

      merged[store.id] = {
        ...fallback[store.id],
        lastVisit: saved.lastVisit || fallback[store.id].lastVisit,
        agentName: saved.agentName || fallback[store.id].agentName,
        inventory: mergedInventory,
        draftOrder:
          saved.draftOrder && typeof saved.draftOrder === 'object'
            ? saved.draftOrder
            : {},
        recentTickets: Array.isArray(saved.recentTickets)
          ? saved.recentTickets
          : [],
      }
    }

    return merged
  } catch {
    return fallback
  }
}

export function saveStoreState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota errors
  }
}

export function resetStoreState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
  return cloneInitialState()
}

export function getStoreIdFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search)
    const requested = params.get('store')
    if (requested && MOCK_STORES.some((s) => s.id === requested)) {
      return requested
    }
  } catch {
    // Fallback to default
  }
  return DEFAULT_STORE_ID
}

export function getRoleFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search)
    const role = params.get('role')
    if (role === 'agente' || role === 'pulpero') {
      return role
    }
  } catch {
    // Fallback to pulpero
  }
  return 'pulpero'
}

export function syncUrlParams(storeId, role) {
  try {
    const url = new URL(window.location.href)
    url.searchParams.set('store', storeId)
    if (role === 'agente') {
      url.searchParams.set('role', 'agente')
    } else {
      url.searchParams.delete('role')
    }
    window.history.replaceState({}, '', url.toString())
  } catch {
    // Ignore history restrictions
  }
}

export function getDefaultQrBaseUrl() {
  const configured = import.meta.env.VITE_PUBLIC_URL
  if (configured) {
    return configured.replace(/\/$/, '')
  }

  try {
    const { hostname, origin, pathname } = window.location
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return PUBLIC_PAGES_URL
    }
    const cleanPath = pathname.replace(/\/index\.html$/, '').replace(/\/$/, '')
    return `${origin}${cleanPath}`
  } catch {
    return PUBLIC_PAGES_URL
  }
}

export function buildCoolerQrUrl(baseUrl, storeId, targetRole = 'pulpero') {
  const cleanBase = (baseUrl || getDefaultQrBaseUrl()).replace(/\/$/, '')
  const params = new URLSearchParams({ store: storeId })
  if (targetRole === 'agente') {
    params.set('role', 'agente')
  }
  return `${cleanBase}/?${params.toString()}`
}
