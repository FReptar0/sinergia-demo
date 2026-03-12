# TECH_SPEC — Especificación Técnica del Cotizador Sinergia

## 1. Stack Tecnológico

| Capa | Tecnología | Justificación |
|------|-----------|---------------|
| Frontend | React 18 + Vite | SPA rápida, hot reload para desarrollo ágil |
| Estilos | Tailwind CSS | Productividad, consistencia, responsive |
| Estado | Zustand o React Context | Ligero, suficiente para la demo |
| Backend | Node.js + Express | Familiar, rápido de implementar |
| Base de datos | SQLite (via better-sqlite3) | Zero-config, portable, migrable a PostgreSQL |
| ORM | Drizzle ORM o Knex.js | Migrations, queries type-safe |
| PDF | @react-pdf/renderer o PDFKit | Generación server-side de PDFs |
| Número a letra | numero-a-letras (npm) | Convertir totales a texto en español |
| Monorepo | Carpeta `/client` y `/server` | Simplicidad para demo |

## 2. Estructura del Proyecto

```
cotizador-sinergia/
├── client/                     # Frontend React
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Header.jsx
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   └── Layout.jsx
│   │   │   ├── budget/
│   │   │   │   ├── BudgetList.jsx          # Dashboard
│   │   │   │   ├── BudgetForm.jsx          # Crear/editar datos generales
│   │   │   │   ├── BudgetEditor.jsx        # Pantalla principal de edición
│   │   │   │   ├── BudgetSection.jsx       # Sección colapsable
│   │   │   │   ├── BudgetItem.jsx          # Concepto individual
│   │   │   │   ├── BudgetItemForm.jsx      # Form de concepto
│   │   │   │   ├── MaterialsTable.jsx      # Tabla de materiales del concepto
│   │   │   │   ├── MaterialRow.jsx         # Fila editable de material
│   │   │   │   ├── CostSummary.jsx         # Panel de costos en tiempo real
│   │   │   │   └── BudgetPreview.jsx       # Vista previa tipo PDF
│   │   │   ├── config/
│   │   │   │   ├── CrewGroupsConfig.jsx    # Configuración de cuadrillas
│   │   │   │   ├── MachineryConfig.jsx     # Configuración de maquinaria
│   │   │   │   └── IndirectCostsConfig.jsx # Panel de costos indirectos
│   │   │   ├── catalog/
│   │   │   │   └── MaterialCatalog.jsx     # Catálogo de materiales
│   │   │   └── shared/
│   │   │       ├── CurrencyDisplay.jsx     # Formato $#,###.##
│   │   │       ├── InlineEdit.jsx          # Edición inline
│   │   │       └── ConfirmDialog.jsx
│   │   ├── hooks/
│   │   │   ├── useBudgetCalculations.js    # Hook con toda la lógica de cálculo
│   │   │   └── useDebounce.js
│   │   ├── lib/
│   │   │   ├── calculations.js             # Funciones puras de cálculo (FASAR, CUI, etc.)
│   │   │   ├── formatters.js               # Formateo de moneda, números
│   │   │   ├── numberToWords.js            # Número a letra en español
│   │   │   └── api.js                      # Cliente HTTP
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── BudgetEditorPage.jsx
│   │   │   ├── BudgetPreviewPage.jsx
│   │   │   └── ConfigPage.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   │   └── sinergia-logo.png               # Logo de Sinergia
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── server/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── budgets.js                  # CRUD presupuestos
│   │   │   ├── sections.js                 # CRUD secciones
│   │   │   ├── items.js                    # CRUD conceptos
│   │   │   ├── materials.js                # CRUD materiales de concepto
│   │   │   ├── catalog.js                  # CRUD catálogo de materiales
│   │   │   ├── config.js                   # Cuadrillas, maquinaria, indirectos
│   │   │   └── pdf.js                      # Generación PDF
│   │   ├── db/
│   │   │   ├── schema.sql                  # DDL de tablas
│   │   │   ├── seed.js                     # Script para cargar SEED_DATA.json
│   │   │   └── connection.js               # Conexión SQLite
│   │   ├── services/
│   │   │   ├── calculationService.js       # Lógica de cálculo server-side
│   │   │   └── pdfService.js               # Generación de PDF
│   │   └── index.js                        # Entry point Express
│   ├── data/
│   │   └── seed_data.json                  # Copia de SEED_DATA.json
│   └── package.json
├── docs/                                   # Estos documentos
│   ├── PRD.md
│   ├── DATA_MODELS.md
│   ├── BUSINESS_RULES.md
│   ├── USER_FLOWS.md
│   ├── TECH_SPEC.md
│   ├── SEED_DATA.json
│   └── UI_WIREFRAMES.md
└── README.md
```

## 3. API Endpoints

### Presupuestos

```
GET    /api/budgets                    → Lista de presupuestos (dashboard)
GET    /api/budgets/:id                → Presupuesto completo con secciones, items, materiales
POST   /api/budgets                    → Crear presupuesto (datos generales)
PUT    /api/budgets/:id                → Actualizar datos generales
DELETE /api/budgets/:id                → Eliminar presupuesto
POST   /api/budgets/:id/duplicate      → Duplicar presupuesto completo
GET    /api/budgets/:id/pdf            → Generar y descargar PDF
```

### Secciones

```
POST   /api/budgets/:budgetId/sections           → Crear sección
PUT    /api/sections/:id                          → Actualizar (nombre, orden)
DELETE /api/sections/:id                          → Eliminar sección
PUT    /api/budgets/:budgetId/sections/reorder    → Reordenar secciones
```

### Conceptos (Items)

```
POST   /api/sections/:sectionId/items             → Crear concepto
PUT    /api/items/:id                             → Actualizar concepto (descripción, cantidad, cuadrilla, etc.)
DELETE /api/items/:id                             → Eliminar concepto
PUT    /api/sections/:sectionId/items/reorder     → Reordenar conceptos
```

### Materiales del Concepto

```
GET    /api/items/:itemId/materials                → Lista materiales del concepto
POST   /api/items/:itemId/materials                → Agregar material
PUT    /api/materials/:id                          → Actualizar material (cantidad, costo)
DELETE /api/materials/:id                          → Eliminar material
PUT    /api/items/:itemId/materials/reorder        → Reordenar materiales
```

### Catálogo de Materiales

```
GET    /api/catalog/materials                      → Lista con búsqueda: ?q=cable&category=Cables
POST   /api/catalog/materials                      → Agregar material al catálogo
PUT    /api/catalog/materials/:id                  → Actualizar
```

### Configuración

```
GET    /api/config/crew-groups                     → Lista de cuadrillas con miembros
PUT    /api/config/crew-groups/:id                 → Actualizar cuadrilla
GET    /api/config/machinery                       → Lista de tipos de maquinaria
PUT    /api/config/machinery/:id                   → Actualizar maquinaria
GET    /api/config/global                          → Parámetros globales (FASAR, tipo cambio, etc.)
PUT    /api/config/global                          → Actualizar parámetros
GET    /api/config/indirect-costs                  → Configuración costos indirectos
PUT    /api/config/indirect-costs                  → Actualizar costos indirectos
```

## 4. Esquema de Base de Datos (SQLite)

```sql
-- Parámetros globales
CREATE TABLE global_config (
    key TEXT PRIMARY KEY,
    value REAL NOT NULL,
    description TEXT,
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Cuadrillas
CREATE TABLE crew_groups (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    hours_per_day INTEGER NOT NULL DEFAULT 8,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE crew_group_members (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    crew_group_id TEXT NOT NULL REFERENCES crew_groups(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    biweekly_salary REAL NOT NULL,
    pay_period_days INTEGER NOT NULL DEFAULT 7,
    quantity INTEGER NOT NULL DEFAULT 1,
    display_order INTEGER NOT NULL DEFAULT 0
);

-- Maquinaria
CREATE TABLE machinery_types (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    hourly_rate REAL NOT NULL,
    is_active INTEGER DEFAULT 1
);

-- Catálogo de materiales
CREATE TABLE material_catalog (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    name TEXT NOT NULL,
    category TEXT,
    default_unit TEXT,
    default_unit_cost REAL,
    supplier TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
);

-- Presupuestos
CREATE TABLE budgets (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    folio TEXT NOT NULL UNIQUE,
    date TEXT NOT NULL,
    client_name TEXT NOT NULL,
    project_description TEXT NOT NULL,
    delivery_time TEXT,
    validity_days INTEGER DEFAULT 30,
    warranty_years INTEGER DEFAULT 2,
    payment_conditions TEXT,
    default_indutifin_pct REAL DEFAULT 40,
    status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'sent', 'approved', 'rejected')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Secciones del presupuesto
CREATE TABLE budget_sections (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    budget_id TEXT NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
);

-- Conceptos
CREATE TABLE budget_items (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    section_id TEXT NOT NULL REFERENCES budget_sections(id) ON DELETE CASCADE,
    item_number INTEGER NOT NULL,
    description TEXT NOT NULL,
    unit TEXT NOT NULL DEFAULT 'PZA',
    quantity REAL NOT NULL DEFAULT 1,
    crew_group_id TEXT REFERENCES crew_groups(id),
    labor_hours_per_unit REAL DEFAULT 0,
    machinery_type_id TEXT REFERENCES machinery_types(id),
    machinery_hours_per_unit REAL DEFAULT 0,
    indutifin_override REAL,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Materiales del concepto
CREATE TABLE budget_item_materials (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    budget_item_id TEXT NOT NULL REFERENCES budget_items(id) ON DELETE CASCADE,
    catalog_material_id TEXT REFERENCES material_catalog(id),
    description TEXT NOT NULL,
    quantity REAL NOT NULL DEFAULT 0,
    unit_cost REAL NOT NULL DEFAULT 0,
    is_supplies INTEGER DEFAULT 0,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
);

-- Configuración costos indirectos (JSON blob por simplicidad en demo)
CREATE TABLE indirect_cost_configs (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    budget_id TEXT REFERENCES budgets(id),
    config_json TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);
```

## 5. Lógica de Cálculo (Client-Side)

Toda la lógica de cálculo debe vivir en `client/src/lib/calculations.js` como funciones puras para que se pueda llamar en tiempo real desde React:

```javascript
// calculations.js — Referencia de implementación
// Ver BUSINESS_RULES.md para detalle completo de cada fórmula

export function calculateFasar(components) { ... }
export function calculateCrewHourlyRate(members, fasar, hoursPerDay) { ... }
export function calculateMaterialsCost(materials) { ... }
export function calculateIntegratedUnitCost(materialsCost, laborHours, crewRate, machHours, machRate) { ... }
export function calculateSalePrice(cui, indutifinPct) { ... }
export function calculateSectionSubtotal(items) { ... }
export function calculateBudgetTotals(sections, ivaRate) { ... }
export function numberToSpanishWords(amount) { ... }
```

**IMPORTANTE:** Los cálculos se ejecutan en el frontend para dar feedback instantáneo. El backend también valida al guardar (no confiar solo en el cliente).

## 6. Generación de PDF

El PDF debe replicar el formato del documento de Sinergia. Estructura:

```
┌─────────────────────────────────────────────┐
│ [LOGO SINERGIA]         PRESUPUESTO No: XXX │
│ www.sinergia...          FECHA: DD/MM/YYYY  │
│                                             │
│ CLIENTE: NOMBRE_CLIENTE                     │
│                                             │
│ NOS PERMITIMOS PRESENTARLE EL PRESUPUESTO.. │
│                                             │
│ DESCRIPCION:                                │
│ [Descripción de la obra]                    │
│                                             │
│ ┌───┬────────────┬────┬────┬────────┬──────┐│
│ │Cs │DESCRIPCION │Und.│Cant│P.Unit  │P.TOT ││
│ ├───┼────────────┼────┼────┼────────┼──────┤│
│ │   │SECCION 1   │    │    │        │SUBTOT││
│ │ 1 │Concepto... │PZA │ 1  │$XX,XXX │$XXX  ││
│ │ 2 │Concepto... │SERV│ 1  │$XX,XXX │$XXX  ││
│ │...│            │    │    │        │      ││
│ │   │SECCION 2   │    │    │        │SUBTOT││
│ │...│            │    │    │        │      ││
│ └───┴────────────┴────┴────┴────────┴──────┘│
│                                             │
│                          SUBTOTAL: $XXX,XXX │
│ CANTIDAD CON LETRA: SON...         IVA: $XX │
│                            TOTAL: $XXX,XXX  │
│                                             │
│ TIEMPOS DE ENTREGA: X-X SEMANAS            │
│ VIGENCIA: 30 DIAS NATURALES                │
│ GARANTIA: 2 AÑOS                           │
│ CONDICIONES: 63% ANTICIPO...               │
│                                             │
│ ATENTAMENTE                                 │
│ ING. OMAR DOMINGUEZ IBARRA                 │
└─────────────────────────────────────────────┘
```

## 7. Seed Script

Al iniciar la app por primera vez, se ejecuta `server/src/db/seed.js` que:

1. Crea todas las tablas si no existen.
2. Lee `SEED_DATA.json`.
3. Inserta parámetros globales, cuadrillas, maquinaria.
4. Inserta el presupuesto de Baja Ferries completo con sus 4 secciones, 22 conceptos y ~343 líneas de materiales.
5. Genera el catálogo de materiales a partir de los materiales únicos del presupuesto.

## 8. Consideraciones de Performance para la Demo

- La data más pesada es la tabla de materiales por concepto (~15-25 filas por concepto).
- Usar virtualization si hay muchos conceptos expandidos simultáneamente (poco probable en demo).
- Debounce de 300ms en ediciones inline antes de recalcular.
- Los cálculos de FASAR y tarifas de cuadrilla se cachean (solo cambian si editan configuración).

## 9. Comandos de Desarrollo

```bash
# Setup inicial
cd server && npm install && npm run seed
cd client && npm install

# Desarrollo
cd server && npm run dev     # Puerto 3001
cd client && npm run dev     # Puerto 5173, proxy a 3001

# Build
cd client && npm run build
cd server && npm start        # Sirve build + API
```
