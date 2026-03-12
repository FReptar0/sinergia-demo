# DATA_MODELS — Modelos de Datos del Cotizador Sinergia

## Origen: Mapeo desde el Excel

El Excel original tiene 6 hojas. Este documento mapea cada hoja a su modelo de datos equivalente en la aplicación.

---

## 1. Presupuesto (Budget)

> Origen: Hoja GENERADOR filas 6-14 + PRESUP filas 8-18 y 57-78

```
Budget {
  id                  UUID        PK
  folio               STRING      NOT NULL UNIQUE  -- Ej: "E26007", "25570"
  date                DATE        NOT NULL         -- Fecha del presupuesto
  client_name         STRING      NOT NULL         -- Ej: "BAJA FERRIES"
  client_contact      STRING      NULLABLE         -- Contacto del cliente
  project_description TEXT        NOT NULL         -- Ej: "SISTEMA ELECTRICO INDUSTRIAL PARA TALLER METAL MECANICA EN PICHILINGUE, LA PAZ B.C.S."
  
  -- Condiciones comerciales
  delivery_time       STRING      NULLABLE         -- Ej: "4-5 SEMANAS"
  validity_days       INTEGER     DEFAULT 30       -- Vigencia en días
  warranty_years      INTEGER     DEFAULT 2        -- Garantía en años
  payment_conditions  TEXT        NULLABLE         -- Ej: "63% ANTICIPO X MATERIALES Y EQUIPOS AL ORDENAR Y RESTO VS ENTREGA A SATISFACCION DEL CLIENTE"
  amount_in_words     STRING      NULLABLE         -- Cantidad con letra (se puede auto-generar)
  
  -- Configuración de costos indirectos para ESTE presupuesto
  indirect_cost_config_id  UUID   FK -> IndirectCostConfig
  
  -- Metadatos
  status              ENUM        DEFAULT 'draft'  -- draft, sent, approved, rejected
  created_at          TIMESTAMP
  updated_at          TIMESTAMP
}
```

**Notas:**
- En el Excel, `GENERADOR!F8` es el número de folio, `GENERADOR!B9` es la fecha, `GENERADOR!B11` es el cliente.
- `PRESUP` jala todos estos datos del GENERADOR con referencias directas.

---

## 2. Sección del Presupuesto (BudgetSection)

> Origen: Filas tipo encabezado en GENERADOR (B18, B27, B38, B42) y PRESUP (filas que contienen SUM de grupo)

```
BudgetSection {
  id                  UUID        PK
  budget_id           UUID        FK -> Budget  NOT NULL
  name                STRING      NOT NULL      -- Ej: "DISTRIBUCION ELECTRICA PRINCIPAL"
  display_order       INTEGER     NOT NULL      -- Para ordenamiento
  created_at          TIMESTAMP
  updated_at          TIMESTAMP
}
```

**Secciones del proyecto ejemplo (Baja Ferries):**

| display_order | name |
|---|---|
| 1 | DISTRIBUCION ELECTRICA PRINCIPAL |
| 2 | INSTALACION ELECTRICA 220 V |
| 3 | INSTALACION ELECTRICA 440 V |
| 4 | MEJORA EN SUBESTACION |

**Notas:**
- En PRESUP, cada sección tiene un subtotal: `F21=SUM(F22:F28)`, `F29=SUM(F30:F39)`, etc.
- El SUBTOTAL general del presupuesto es la suma de todos los subtotales de sección: `F57=F44+F40+F29+F21`.

---

## 3. Concepto de Obra (BudgetItem)

> Origen: Cada fila de datos en GENERADOR (filas 19-44) y su correspondiente en PRESUP

```
BudgetItem {
  id                  UUID        PK
  section_id          UUID        FK -> BudgetSection  NOT NULL
  item_number         INTEGER     NOT NULL      -- Número de concepto (Cs en Excel). Ej: 1, 2, 3...
  description         TEXT        NOT NULL      -- Descripción detallada del trabajo/suministro
  unit                STRING      NOT NULL      -- PZA, SERV, LOTE, M, ML, M2, KG, etc.
  quantity            DECIMAL     NOT NULL      -- Cantidad del concepto
  display_order       INTEGER     NOT NULL
  
  -- Asignación de mano de obra
  crew_group_id       UUID        FK -> CrewGroup  NULLABLE  -- Grupo de cuadrilla (GP1-GP6)
  labor_hours_per_unit DECIMAL    DEFAULT 0     -- Tiempo estimado en horas por unidad (H en Excel)
  
  -- Asignación de maquinaria
  machinery_type_id   UUID        FK -> MachineryType  NULLABLE
  machinery_hours_per_unit DECIMAL DEFAULT 0   -- Tiempo de máquina por unidad (M en Excel)
  
  -- % INDUTIFIN específico para este concepto
  -- Si es NULL, usa el valor default del presupuesto
  indutifin_override  DECIMAL     NULLABLE      -- Ej: 40, 30, 25 (porcentaje)
  
  -- Campos calculados (se recalculan, no se persisten, o se cachean)
  -- material_cost_per_unit   = SUM(item_materials.quantity * item_materials.unit_cost)
  -- labor_cost_per_unit      = labor_hours_per_unit * crew_group.hourly_rate
  -- machinery_cost_per_unit  = machinery_hours_per_unit * machinery_type.hourly_rate
  -- integrated_unit_cost     = material_cost_per_unit + labor_cost_per_unit + machinery_cost_per_unit
  -- integrated_total_cost    = integrated_unit_cost * quantity
  -- sale_unit_price          = integrated_unit_cost * (1 + indutifin_pct / 100)
  -- sale_total_price         = sale_unit_price * quantity
  
  created_at          TIMESTAMP
  updated_at          TIMESTAMP
}
```

**Ejemplo de concepto (del Excel real):**

```
Concepto 5 (GENERADOR fila 23):
  description: "SUMINISTRO, MONTAJE E INSTALACION DE TRANSFORMADOR SECO 30 kVA, 220/127V-440V..."
  unit: "PZA"
  quantity: 1
  crew_group: GP2 (1 Ing + 1 Téc + 2 Ayud)
  labor_hours_per_unit: 12
  machinery_type: NULL (sin maquinaria)
  indutifin_override: 40%
  
  Cálculos:
    material_cost_per_unit:  $21,670.00  (desde MATER!F81)
    labor_cost_per_unit:     $5,849.31   (12 hrs × $487.44/hr)
    machinery_cost_per_unit: $0.00
    integrated_unit_cost:    $27,519.31
    sale_unit_price:         $38,526.83  ($27,519.31 × 1.40)
    sale_total_price:        $38,526.83  (× 1 unidad)
```

---

## 4. Material del Concepto (BudgetItemMaterial)

> Origen: Hoja MATER — cada bloque de líneas asignado a un concepto

```
BudgetItemMaterial {
  id                  UUID        PK
  budget_item_id      UUID        FK -> BudgetItem  NOT NULL
  catalog_material_id UUID        FK -> MaterialCatalog  NULLABLE  -- Si viene del catálogo
  line_number         STRING      NOT NULL      -- Ej: "1.1", "2.3", "2.15"
  description         STRING      NOT NULL      -- Ej: "CABLE THW CAL 6 AWG NEGRO"
  quantity            DECIMAL     NOT NULL      -- Puede ser fórmula (ej: =25*3*1.1 = 82.5)
  unit_cost           DECIMAL     NOT NULL      -- Costo unitario en MXN
  -- total_cost = quantity * unit_cost (calculado)
  
  is_supplies         BOOLEAN     DEFAULT FALSE -- TRUE si es la línea de "INSUMOS"
  display_order       INTEGER     NOT NULL
  created_at          TIMESTAMP
  updated_at          TIMESTAMP
}
```

**Ejemplo de bloque de materiales (MATER block 2, concepto "Circuito alimentador 380V"):**

| line | description | qty | unit_cost | total |
|------|------------|-----|-----------|-------|
| 2.1 | CABLE THW CAL 6 AWG NEGRO | 82.5 | $53.67 | $4,427.78 |
| 2.2 | CABLE THW CAL 6 AWG BLANCO | 27.5 | $53.67 | $1,475.93 |
| 2.3 | CABLE THW CAL 10 AWG VERDE | 27.5 | $21.00 | $577.50 |
| 2.4 | TUBO EMT 35MM | 8 | $351.13 | $2,809.04 |
| 2.5 | CONECTOR RECTO 35 MM C CONTRA | 6 | $33.00 | $198.00 |
| 2.6 | MONITOR 35MM | 2 | $15.00 | $30.00 |
| 2.7 | CURVA EMT 35 MM | 2 | $50.00 | $100.00 |
| 2.8 | CONDULET LR 35MM | 2 | $160.86 | $321.72 |
| 2.9 | ABRAZADERA UNICANAL 35MM | 24 | $15.00 | $360.00 |
| 2.10 | SOPORTE UNICANAL 4X4 | 2 | $330.00 | $660.00 |
| 2.11 | COPLE 35MM | 10 | $20.00 | $200.00 |
| 2.12 | INTERRUPTOR CAJA MOLDEADA NEMA 1 | 2 | $3,572.00 | $7,144.00 |
| 2.13 | TUBO SAPA 35 MM | 1 | $50.00 | $50.00 |
| 2.14 | CONECTOR RECTO 35MM TIPO SAPA | 2 | $30.00 | $60.00 |
| 2.15 | INSUMOS | 1 | $100.00 | $100.00 |
| **TOTAL** | | | | **$18,513.96** |

**Notas importantes:**
- Cada concepto tiene un bloque de hasta ~18-24 líneas de materiales en MATER.
- La última línea suele ser "INSUMOS" (materiales menores/consumibles).
- Las cantidades pueden incluir fórmulas de cálculo. Ej: cable = metros_tramo × número_conductores × factor_desperdicio (=25*3*1.1).
- Hay parámetros globales en MATER: tipo de cambio del dólar ($25 MXN) y factor de insumos (20%).
- El total del bloque (celda F) es referenciado por GENERADOR columna E.

---

## 5. Catálogo de Materiales (MaterialCatalog)

> Origen: Agregación de todos los materiales únicos usados en MATER a lo largo de múltiples presupuestos

```
MaterialCatalog {
  id                  UUID        PK
  name                STRING      NOT NULL      -- Ej: "CABLE THW CAL 6 AWG NEGRO"
  category            STRING      NULLABLE      -- Ej: "Cables", "Tubería EMT", "Conectores", "Tableros"
  default_unit        STRING      NULLABLE      -- M, PZA, ROLLO, etc.
  default_unit_cost   DECIMAL     NULLABLE      -- Último precio conocido
  supplier            STRING      NULLABLE      -- Proveedor habitual
  sku                 STRING      NULLABLE      -- Código del proveedor
  is_active           BOOLEAN     DEFAULT TRUE
  created_at          TIMESTAMP
  updated_at          TIMESTAMP
}
```

**Categorías comunes identificadas en el Excel:**

| Categoría | Ejemplos |
|-----------|----------|
| Cables y Conductores | Cable THW cal 6/10/12 AWG, Cable desnudo cal 2 AWG |
| Tubería y Canalización | Tubo EMT 35mm/21mm/16mm, Tubo SAPA, Tubo Licuatite |
| Conectores y Accesorios | Conector recto, Cople, Curva EMT, Condulet, Monitor |
| Fijación | Abrazadera unicanal, Soporte unicanal, Taquetes tipo Z |
| Protección y Control | Interruptor termomagnético, ITM caja moldeada, Breaker |
| Tableros | Tablero CCB 440V, Tablero distribución I-Line |
| Puesta a Tierra | Varilla Coperweld, Soldadura Cadweld, Zapatas compresión |
| Iluminación | Luminaria suspendida LED 100W |
| Equipos Principales | Transformador seco 30 kVA |
| Insumos y Consumibles | Cinta aislante, Cinchos plásticos, Tornillería |

---

## 6. Grupo de Cuadrilla (CrewGroup)

> Origen: Hoja SALAR — 6 grupos predefinidos (GP1-GP6)

```
CrewGroup {
  id                  UUID        PK
  code                STRING      NOT NULL UNIQUE  -- "GP1", "GP2", etc.
  name                STRING      NOT NULL         -- Descripción de composición
  hourly_rate         DECIMAL     NOT NULL         -- Costo por hora calculado (con FASAR)
  weekly_rate         DECIMAL     NULLABLE         -- Para referencia
  is_active           BOOLEAN     DEFAULT TRUE
  created_at          TIMESTAMP
  updated_at          TIMESTAMP
}
```

```
CrewGroupMember {
  id                  UUID        PK
  crew_group_id       UUID        FK -> CrewGroup  NOT NULL
  role                STRING      NOT NULL      -- "INGENIERO SUP.", "TECNICO", "AYUDANTE"
  biweekly_salary     DECIMAL     NOT NULL      -- Salario catorcenal bruto
  quantity            INTEGER     NOT NULL      -- Cuántos de este rol en la cuadrilla
  pay_period_days     INTEGER     NOT NULL      -- Divisor: 5 (L-V) o 7 (L-D)
  display_order       INTEGER     NOT NULL
}
```

**Datos reales del Excel (SALAR):**

| Código | Composición | Salario Catorcenal | Hrs Jornada | Costo/Hora |
|--------|------------|-------------------|-------------|------------|
| GP1 | 1 Ing. Supervisor | $5,300 (/7 días) | 8 hrs | $138.95 |
| GP2 | 1 Ing.Sup + 1 Téc + 2 Ayud | $5,300+$5,300+$3,000×2 (/5 días) | 10 hrs | **$487.44** |
| GP3 | 1 Ing.Sup + 1 Téc + 1 Ayud | $5,300+$5,300+$3,000 (/5 días) | 10 hrs | $399.35 |
| GP4 | 1 Ing.Sup + 2 Ayud | $5,300+$3,000×2 (/7 días) | 8 hrs | $296.26 |
| GP5 | 1 Ing + 1 Ayud | $5,300+$3,000 (/7 días) | 8 hrs | $217.61 |
| GP6 | 1 Ing.Sup + 1 Téc | $5,300+$5,300 (/7 días) | 8 hrs | $277.91 |

**FASAR (Factor de Salario Real): 1.4682**

Composición del FASAR:
- IMSS patronal: 27.49%
- INFONAVIT: 5%
- SAR: 2%
- Aguinaldo: 30 días/365 = 8.22%
- Vacaciones: 15 días/365 = 4.11%
- **Total factor: 46.82% → FASAR = 1.4682**

**Fórmula de costo por hora de cuadrilla:**
```
Para cada miembro:
  salario_diario = salario_catorcenal / pay_period_days
  salario_diario_integrado = salario_diario × FASAR
  costo_miembro = salario_diario_integrado × cantidad_del_rol

total_diario = SUM(costo_miembro de todos los roles)
costo_por_hora = total_diario / horas_jornada
```

---

## 7. Tipo de Maquinaria (MachineryType)

> Origen: GENERADOR columnas L-N, filas 8-13

```
MachineryType {
  id                  UUID        PK
  code                STRING      NOT NULL UNIQUE  -- "Mq1", "Mq2", etc.
  name                STRING      NOT NULL         -- "RETRO", "GRUA", etc.
  hourly_rate         DECIMAL     NOT NULL         -- Costo por hora
  is_active           BOOLEAN     DEFAULT TRUE
  created_at          TIMESTAMP
  updated_at          TIMESTAMP
}
```

**Datos reales del Excel:**

| Código | Nombre | Costo/Hora |
|--------|--------|------------|
| Mq1 | RETRO (Retroexcavadora) | $800 |
| Mq2 | GRUA | $800 |
| Mq3 | RETRO + GRUA | $1,600 |
| Mq4 | PLATAFORMA ARTICULADA | $1,500 |
| Mq5 | (sin nombre) | — |
| Mq6 | (sin nombre) | — |

**Nota:** La mayoría de los conceptos eléctricos NO usan maquinaria. Solo algunos conceptos como instalación de luminarias (Mq2, 0.5 hrs) o trabajos en altura la requieren.

---

## 8. Configuración de Costos Indirectos (IndirectCostConfig)

> Origen: Hoja INDIR completa

```
IndirectCostConfig {
  id                  UUID        PK
  name                STRING      NOT NULL      -- Ej: "Default Sinergia" o nombre del presupuesto
  
  -- Duración del proyecto
  admin_duration_months   DECIMAL  NOT NULL     -- Duración de administración (INDIR!D11)
  project_duration_months DECIMAL  NOT NULL     -- Duración de la obra (INDIR!D12)
  
  -- El costo directo total se calcula del presupuesto, no se guarda aquí
  -- direct_cost se obtiene de: SUM(budget_items.integrated_total_cost)
  
  -- a) ADMINISTRACIÓN CENTRAL
  -- a.1) Honorarios, sueldos y prestaciones
  central_staff        JSON       NOT NULL      -- Array de {role, category, monthly_salary, pct_this_project}
  central_staff_benefits_pct DECIMAL NOT NULL   -- % cuotas obrero-patronales (=FASAR components sum ≈ 46.82%)
  central_travel_expenses    DECIMAL DEFAULT 0  -- Pasajes y viáticos mensuales
  
  -- a.2) Depreciación, mantenimiento y rentas
  central_depreciation JSON       NOT NULL      -- Array de {concept, monthly_cost, pct_this_project}
  
  -- a.3) Servicios externos
  central_external     JSON       NOT NULL      -- Array de {concept, monthly_cost, pct_this_project}
  
  -- a.4) Gastos de oficina
  central_office       JSON       NOT NULL      -- Array de {concept, monthly_cost, pct_this_project}
  
  -- b) ADMINISTRACIÓN DE CAMPO
  -- b.1) Personal de campo
  field_staff          JSON       NOT NULL      -- Array de {role, position, monthly_salary, months_in_project}
  field_staff_benefits_pct DECIMAL NOT NULL
  field_travel_expenses    DECIMAL DEFAULT 0
  
  -- b.2) Depreciación campo
  field_depreciation   JSON       NOT NULL      -- Array de {concept, monthly_cost} × project_duration
  
  -- b.3) Servicios profesionales
  field_professional_services DECIMAL DEFAULT 0
  
  -- b.4) Fletes y acarreos
  field_freight        JSON       NOT NULL      -- Array de {concept, total_cost}
  
  -- b.5) Gastos de oficina de campo
  field_office         JSON       NOT NULL      -- Array de {concept, monthly_cost} × project_duration
  
  -- b.6) Trabajos previos y auxiliares
  field_preliminary_works DECIMAL  DEFAULT 0
  
  -- c) SEGUROS Y FIANZAS
  insurance_advance_bond    DECIMAL DEFAULT 0
  insurance_compliance_bond DECIMAL DEFAULT 0
  insurance_warranty_bond   DECIMAL DEFAULT 0
  insurance_other           DECIMAL DEFAULT 0
  insurance_premium         DECIMAL DEFAULT 0
  
  -- Márgenes adicionales
  financing_pct        DECIMAL    NOT NULL      -- Financiamiento (INDIR!D116). Ej: 0.02 (2%)
  profit_pct           DECIMAL    NOT NULL      -- Utilidad (INDIR!D117). Ej: 0.0936 (9.36%)
  
  -- Resultado calculado
  -- indirect_total_pct = admin_central_pct + admin_field_pct + insurance_pct
  -- indutifin_pct = indirect_total_pct + financing_pct + profit_pct
  
  created_at           TIMESTAMP
  updated_at           TIMESTAMP
}
```

**Datos reales del Excel (INDIR) - Resumen:**

```
Duración administración: 6 meses
Duración obra: 5 meses
Costo directo total: $455,388.15 (calculado de GENERADOR!R146)

a) Admin Central:
   a.1) Personal: Gerente $30,000 (10%), Admin $15,000 (7%), Secretaria $6,000 (5%),
        Jefe Procesos $15,000 (20%), Supervisor $10,000 (20%), Ventas $10,000 (2%)
        Subtotal: $9,550/mes → +cuotas 46.82% + viáticos $12,000 = $26,022.71
        × 6 meses = $156,136.26 → % del CD: 0.39%
   a.2) Rentas: Edificio $8,000 (10%), Instalaciones $5,000 (10%), Vehículos $6,500 (10%)
   a.3) Externos: Despacho contable $4,660 (10%)
   a.4) Oficina: Gastos admin $3,000, Papelería $1,500, Luz $4,000, Tel $1,800, Otros $3,000 (10%)

b) Admin Campo:
   b.1) Residente $20,000×5, Almacenista $10,000×5, Vigilancia $7,000×5 = $185,000
   b.2) Hospedaje $4,500, Almacén $5,000, Campamento $15,000, Vehículos $10,000 (×5 meses)
   b.4) Fletes: Equipo $10,000, Campamento $5,000, Elementos/Mobiliario $100,000
   b.5) Papelería $60×5 meses
   b.6) Construcciones provisionales: $15,000

c) Seguros: Cumplimiento $5,000, Garantías $7,500

RESUMEN:
  Admin Central:     0.39%
  Admin Campo:       1.26%
  Seguros/Fianzas:   0.03%
  ──────────────────────
  Indirecto Total:   1.68%
  Financiamiento:    2.00%
  Utilidad:          9.36%
  ══════════════════════
  INDUTIFIN Total:   ~1.80% (sobre costo directo)
```

**IMPORTANTE:** El valor de INDUTIFIN calculado en INDIR (~1.80%) NO es el que se aplica directamente en PRESUP. En la práctica, Omar usa un **porcentaje discrecional por concepto** en la columna S del GENERADOR (típicamente 40%, pero ajustable: 25%, 30%, etc.). Esto le permite tener margen comercial diferenciado por concepto según la complejidad o estrategia de precio.

El INDUTIFIN de la hoja INDIR sirve como **respaldo documental** para licitaciones públicas donde se exige el desglose completo de costos indirectos, financiamiento y utilidad.

---

## 9. Parámetros Globales (GlobalConfig)

> Origen: MATER H1-H2, SALAR C2

```
GlobalConfig {
  id                  UUID        PK
  key                 STRING      NOT NULL UNIQUE
  value               DECIMAL     NOT NULL
  description         STRING      NULLABLE
  updated_at          TIMESTAMP
}
```

**Valores actuales:**

| Key | Value | Descripción |
|-----|-------|-------------|
| `exchange_rate_usd` | 25.00 | Tipo de cambio USD/MXN (MATER!H1) |
| `supplies_factor` | 0.20 | Factor de insumos/consumibles (MATER!H2) |
| `fasar` | 1.4682 | Factor de Salario Real (SALAR!C2) |
| `iva_rate` | 0.16 | Tasa de IVA (16%) |
| `default_indutifin_pct` | 40 | % INDUTIFIN default para conceptos nuevos |

---

## 10. Diagrama de Relaciones

```
GlobalConfig (singleton)
    │
    ├── exchange_rate_usd
    ├── supplies_factor
    ├── fasar
    ├── iva_rate
    └── default_indutifin_pct

MaterialCatalog (N)
    │
    └── referenced by BudgetItemMaterial.catalog_material_id

CrewGroup (1) ──> (N) CrewGroupMember
    │
    └── referenced by BudgetItem.crew_group_id

MachineryType (N)
    │
    └── referenced by BudgetItem.machinery_type_id

IndirectCostConfig (N)
    │
    └── referenced by Budget.indirect_cost_config_id

Budget (1)
    │
    ├──> (N) BudgetSection (1)
    │         │
    │         └──> (N) BudgetItem (1)
    │                   │
    │                   ├──> (N) BudgetItemMaterial
    │                   ├──> (1) CrewGroup (FK)
    │                   └──> (1) MachineryType (FK, nullable)
    │
    └──> (1) IndirectCostConfig (FK)
```

---

## 11. Índices y Constraints Recomendados

```sql
-- Índices principales
CREATE INDEX idx_budget_folio ON budgets(folio);
CREATE INDEX idx_budget_status ON budgets(status);
CREATE INDEX idx_budget_section_budget ON budget_sections(budget_id, display_order);
CREATE INDEX idx_budget_item_section ON budget_items(section_id, display_order);
CREATE INDEX idx_budget_item_material_item ON budget_item_materials(budget_item_id, display_order);
CREATE INDEX idx_material_catalog_name ON material_catalog(name);
CREATE INDEX idx_material_catalog_category ON material_catalog(category);

-- Constraints de negocio
-- quantity > 0 en BudgetItem y BudgetItemMaterial
-- unit_cost >= 0 en BudgetItemMaterial
-- hourly_rate > 0 en CrewGroup y MachineryType
-- indutifin_override BETWEEN 0 AND 100 (si no es NULL)
-- folio es UNIQUE por budget
```
