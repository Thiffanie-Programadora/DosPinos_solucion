# DosPinos_solucion · Cámara Fría QR

> **Concepto no oficial · Thifanie Digital Studio** · WhatsApp demo: **6207-4288**

Prototipo web responsive (*mobile-first*) construido en **React + Vite + Tailwind CSS** para agilizar el control de inventario y solicitud de faltantes en cámaras frías mediante escaneo de código QR, diseñado como **complemento operativo ligero del portal Abastecidos**.

---

## 1. Relación con el portal Abastecidos

**DosPinos_solucion** no reemplaza el portal oficial **Abastecidos** ni los procesos formales de facturación, crédito o ruta:

- **Abastecidos** sigue siendo el canal oficial de gestión comercial, facturación y confirmación de pedidos.
- **Cámara Fría QR** resuelve el punto de fricción diario frente al enfriador: permite que el pulpero vea en segundos qué falta desde la última visita del agente sin pasar por un login pesado, y que envíe un **ticket estructurado de reposición** con estado **`Pendiente de validación`** para confirmación del agente o carga en ruta.

---

## 2. Flujo operativo de cámara fría por QR

1. **Escaneo QR sin fricción (`?store=dona-odili`)**:
   - Cada cámara fría apunta a su URL única (por ejemplo `?store=dona-odili` para **Pulpería Doña Odili · Cámara Fría #DP-049**).
   - Al abrir, muestra de inmediato el inventario de la última visita, alertas visuales de stock bajo/crítico y el botón **Reiniciar** para restaurar la demo.
2. **Doble rol en una línea**:
   - **Modo Pulpero**: revisa faltantes, suma/resta unidades con `+ / -` (o usa **Sugerir faltantes** para completar hasta la meta) y genera el ticket de reposición.
   - **Modo Agente**: actualiza las unidades que quedaron o se dejaron durante la visita y registra la fecha de visita; todo el inventario vivo se persiste automáticamente en `localStorage`.
3. **Salida estructurada por WhatsApp**:
   - Genera un ticket con ID de orden, cámara fría, pulpería, cuenta de referencia en Abastecidos, estado **`Pendiente de validación`**, desglose por producto, total de unidades y total estimado en colones (`₡`).
   - Incluye botón para **Copiar ticket** y enlace directo a `https://wa.me/50662074288?text=...`.

---

## 3. Candado de seguridad (PIN / Teléfono autorizado)

Para evitar pedidos accidentales o de personas ajenas que escaneen el QR pegado en la cámara fría, la vista de inventario es de consulta abierta, pero al tocar **Enviar ticket** se exige pasar un candado de verificación específico para esa pulpería:

- **PIN de 4 dígitos** asignado a la cámara fría, o
- **Teléfono autorizado** registrado para ese comercio (acepta formatos con guiones o prefijo `506`).

Si el dato no coincide, se muestra un mensaje claro de error y no se genera el ticket. En modo demo, el modal incluye un botón de **Prueba rápida** que autocompleta el dato válido de la tienda activa.

### Tiendas de prueba incluidas

| Parámetro URL | Pulpería | Cámara Fría | PIN demo | Teléfono autorizado demo |
| --- | --- | --- | --- | --- |
| `?store=dona-odili` | Pulpería Doña Odili | `#DP-049` | `0491` | `8845-1209` / `6207-4288` |
| `?store=mini-el-roble` | Minisúper El Roble | `#DP-118` | `1184` | `8712-3340` / `6207-4288` |
| `?store=abastecedor-la-esquina` | Abastecedor La Esquina | `#DP-203` | `2037` | `8390-5511` / `6207-4288` |

---

## 4. Estructura recomendada en `src/`

```text
src/
├── components/
│   ├── AppHeader.jsx            # Barra superior web de Thifanie Digital Studio, selector ?store= y botón Reiniciar
│   ├── StoreOverview.jsx        # Cabecera de tienda/cámara fría, última visita, KPIs y selector de rol
│   ├── RoleSwitcher.jsx         # Selector doble rol en una línea (Pulpero / Agente)
│   ├── InventoryList.jsx        # Buscador, filtros por estado/categoría y cuadrícula de productos
│   ├── ProductCard.jsx          # Tarjeta de SKU con barra de nivel y controles + / -
│   ├── OrderSidebar.jsx         # Panel lateral de pedido / visita en escritorio
│   ├── OrderBar.jsx             # Barra inferior fija en móvil con total estimado y botón Enviar ticket
│   ├── SecurityTicketModal.jsx  # Candado PIN/teléfono + vista previa, copia y enlace WhatsApp
│   └── RecentTickets.jsx        # Historial reciente de tickets guardados en localStorage
├── data/
│   └── mockStores.js            # Configuración del estudio y catálogo mock de tiendas
├── utils/
│   ├── formatters.js            # Formato en colones (₡), fechas, teléfonos y estados de stock
│   ├── storage.js               # Lectura/escritura/reinicio de localStorage y sync con ?store=
│   └── whatsappTicket.js        # Generador de ID de orden, mensaje estructurado y URL wa.me
├── App.jsx                      # Sitio web completo responsive (cuadrícula + panel lateral) y estado global
├── index.css                    # Entrada Tailwind CSS v4 y utilidades base
└── main.jsx                     # Punto de montaje React
```

---

## 5. Desarrollo local

```bash
npm install
npm run dev
```

Para compilar a producción y verificar lint:

```bash
npm run lint
npm run build
```
