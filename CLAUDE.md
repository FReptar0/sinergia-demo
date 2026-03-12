# CLAUDE.md — Cotizador Sinergia

## Proyecto
Aplicación web de generación de presupuestos para **Sinergia Ingeniería Total**, una empresa de instalaciones eléctricas industriales en La Paz, B.C.S., México. Reemplaza un Excel complejo de 6 hojas con una app intuitiva.

**Contexto:** Esto es una demo para mostrar al Ing. Omar Domínguez Ibarra la próxima semana. Debe funcionar, verse profesional, y mostrar datos reales que Omar reconozca. No sobre-ingeniear: priorizar que funcione end-to-end sobre perfección.

## Documentación
Toda la especificación está en `/docs`:
- `PRD.md` — Problema, alcance, prioridades (P0/P1/P2)
- `DATA_MODELS.md` — Entidades, relaciones, constraints, datos de ejemplo
- `BUSINESS_RULES.md` — Fórmulas de costeo (FASAR, CUI, INDUTIFIN), reglas de validación, cheat sheet JS
- `USER_FLOWS.md` — 10 flujos de usuario con frecuencia de uso
- `TECH_SPEC.md` — Stack, estructura de carpetas, API endpoints, schema SQL
- `SEED_DATA.json` — Datos reales del presupuesto Baja Ferries (22 conceptos, 343 materiales)
- `UI_WIREFRAMES.md` — Wireframes ASCII de 5 pantallas, componentes, interacciones

**Lee TODOS los documentos antes de escribir código.** La lógica de negocio está en BUSINESS_RULES.md y las fórmulas finales están en la sección "Cheat Sheet para Implementación".

## Stack
- **Frontend:** React 18 + Vite + Tailwind CSS
- **Backend:** Node.js + Express
- **DB:** SQLite (better-sqlite3)
- **PDF:** @react-pdf/renderer o html-pdf-node
- **Monorepo:** `/client` y `/server` en raíz

## Orden de Implementación

### Fase 1: Backend + Data ✅ COMPLETADA
1. ✅ Schema SQL (`server/src/db/schema.sql`)
2. ✅ Conexión SQLite (`server/src/db/connection.js`)
3. ✅ Script de seed (`server/src/db/seed.js`) — 6 cuadrillas, 4 maquinarias, 1 presupuesto, 4 secciones, 22 conceptos, 343 materiales, 93 en catálogo
4. ✅ Express server con rutas CRUD: budgets, sections, items, materials, catalog, config
5. ✅ GET `/api/budgets` retorna presupuesto completo con cálculos en tiempo real
6. ✅ GET `/api/config/crew-groups` y `/api/config/machinery`
7. ✅ Validado: Concepto 5 (Transformador 30 kVA) CUI=$27,519.31 — coincide con BUSINESS_RULES

### Fase 2: Frontend — Editor de Presupuesto (pantalla principal, P0)
1. Setup Vite + React + Tailwind + React Router
2. Layout con header (logo Sinergia, navegación)
3. `DashboardPage` — Lista de presupuestos con folio, cliente, total, estado
4. `BudgetEditorPage` — **LA pantalla más importante:**
   - Header con datos generales editables + totales en tiempo real
   - Secciones como acordeones colapsables con subtotal
   - Lista de conceptos por sección: Cs, Descripción (truncada), Und, Cant, P.V.Unit, P.V.Total
   - Concepto expandible mostrando: config (cuadrilla, hrs, maquinaria, INDUTIFIN%), tabla de materiales, panel de costos
5. `lib/calculations.js` — Funciones puras de cálculo (ver BUSINESS_RULES.md §13)
6. **Validar:** Abrir el presupuesto Baja Ferries → los totales deben coincidir con SEED_DATA._calculated_totals ($594,155.67 subtotal, $689,220.57 total)

### Fase 3: Edición en Tiempo Real (P0)
1. Edición inline de materiales (cantidad, costo unitario) → recalcula CUI → recalcula P.V. → recalcula subtotales → recalcula total
2. Edición de concepto (cantidad, horas, cuadrilla, INDUTIFIN%)
3. Agregar/eliminar materiales en un concepto
4. Agregar/eliminar conceptos en una sección
5. Agregar/eliminar secciones
6. Crear nuevo presupuesto (modal con datos generales)
7. **Validar:** Cambiar cantidad de un material → todo el pipeline de cálculos se actualiza instantáneamente

### Fase 4: Vista Previa + PDF (P1)
1. `BudgetPreviewPage` — Render del presupuesto en formato de documento formal (ver UI_WIREFRAMES.md §Pantalla 3)
2. Replicar el formato del PDF de Sinergia: logo, tabla de conceptos por sección, subtotales, IVA, total, cantidad con letra, condiciones
3. Generación de PDF server-side (endpoint GET `/api/budgets/:id/pdf`)
4. Función de número a letras en español ("SON QUINIENTOS... PESOS XX/100 M.N.")

### Fase 5: Extras (P1-P2, si da tiempo)
1. Duplicar presupuesto
2. Catálogo de materiales con búsqueda/autocompletado
3. Panel de configuración de cuadrillas (SALAR)
4. Panel de costos indirectos simplificado (INDIR)

## Reglas de Cálculo Críticas

```
FASAR = 1.4682

Costo/hora cuadrilla:
  Por miembro: (salario_catorcenal / dias_periodo) × FASAR × cantidad
  Total: SUM(miembros) / horas_jornada

Costo Unitario Integrado (CUI):
  = SUM(materiales.qty × materiales.unit_cost)
  + (horas_labor × costo_hora_cuadrilla)
  + (horas_maquinaria × tarifa_hora_maquinaria)

Precio Venta Unitario = CUI × (1 + INDUTIFIN% / 100)
Precio Venta Total = PV_Unitario × cantidad

Subtotal = SUM(PV_Total de todos los conceptos)
IVA = Subtotal × 0.16
Total = Subtotal + IVA
```

El INDUTIFIN% default es 40, pero cada concepto puede tener override (ej: concepto 21 usa 30%, concepto 22 usa 25%).

## Datos de Validación

El presupuesto seed (folio 25570, Baja Ferries) produce estos totales (calculados en tiempo real):
- Sección "DISTRIBUCION ELECTRICA PRINCIPAL": $164,413.40 (8 conceptos)
- Sección "INSTALACION ELECTRICA 220 V": $193,011.26 (10 conceptos)
- Sección "INSTALACION ELECTRICA 440 V": $72,591.65 (2 conceptos)
- Sección "MEJORA EN SUBESTACION": $186,510.72 (2 conceptos)
- **Subtotal: $616,527.03**
- **IVA: $98,644.32**
- **Total: $715,171.35**

NOTA: Los totales del BUSINESS_RULES.md ($594K) corresponden a una revisión diferente (E26007).
Los cálculos individuales (ej: CUI Concepto 5 = $27,519.31) coinciden exactamente con las fórmulas documentadas.

## Estilo Visual
- Colores: Negro, naranja Sinergia (#F7941D), blanco, grises neutros
- Densidad alta de información (estilo dashboard/spreadsheet, no estilo landing page)
- Números con font monoespaciada para alineación en tablas
- Formato moneda: `$ #,###.##` (dos decimales, comas como separador de miles)
- Responsive no es prioridad (desktop-first, 1280px+)

## Estructura de Archivos Esperada

```
cotizador-sinergia/
├── client/
│   ├── src/
│   │   ├── components/budget/    # BudgetEditor, BudgetSection, BudgetItem, MaterialsTable, CostSummary, BudgetPreview
│   │   ├── components/layout/    # Header, Layout
│   │   ├── components/shared/    # CurrencyDisplay, InlineEdit
│   │   ├── lib/calculations.js   # Funciones puras de cálculo
│   │   ├── lib/api.js            # Cliente HTTP
│   │   ├── pages/                # DashboardPage, BudgetEditorPage, BudgetPreviewPage
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── server/
│   ├── src/
│   │   ├── db/schema.sql
│   │   ├── db/seed.js
│   │   ├── db/connection.js
│   │   ├── routes/               # budgets, sections, items, materials, config, pdf
│   │   └── index.js
│   ├── data/seed_data.json
│   └── package.json
├── docs/                         # Los 7 documentos de especificación
└── README.md
```

## Notas Importantes
- Los datos en SEED_DATA.json son **datos reales de un cliente**. El Ing. Omar debe reconocer cada concepto, material y precio al ver la demo.
- Cada concepto tiene un campo `_calculated` en la seed con los valores esperados. Úsalos para validar tu implementación.
- Las descripciones de conceptos son LARGAS (~200 chars). El UI debe manejar texto largo con truncado + expansión.
- La mayoría de conceptos NO usan maquinaria (machinery_type_code: null). Solo conceptos 17 y 18 usan grúa (Mq2).
- El concepto 21 (Nicho/murete) usa GP3, no GP2 como los demás. Y tiene INDUTIFIN de 30%.
- El concepto 22 (Tablero I-Line) tiene INDUTIFIN de 25% porque su costo de materiales es altísimo ($105K).
