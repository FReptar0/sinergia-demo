-- Parámetros globales
CREATE TABLE IF NOT EXISTS global_config (
    key TEXT PRIMARY KEY,
    value REAL NOT NULL,
    description TEXT,
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Cuadrillas
CREATE TABLE IF NOT EXISTS crew_groups (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    hours_per_day INTEGER NOT NULL DEFAULT 8,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS crew_group_members (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    crew_group_id TEXT NOT NULL REFERENCES crew_groups(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    biweekly_salary REAL NOT NULL,
    pay_period_days INTEGER NOT NULL DEFAULT 7,
    quantity INTEGER NOT NULL DEFAULT 1,
    display_order INTEGER NOT NULL DEFAULT 0
);

-- Maquinaria
CREATE TABLE IF NOT EXISTS machinery_types (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    hourly_rate REAL NOT NULL,
    is_active INTEGER DEFAULT 1
);

-- Catálogo de materiales
CREATE TABLE IF NOT EXISTS material_catalog (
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
CREATE TABLE IF NOT EXISTS budgets (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    folio TEXT NOT NULL UNIQUE,
    date TEXT NOT NULL,
    client_name TEXT NOT NULL,
    project_description TEXT NOT NULL,
    delivery_time TEXT,
    validity_days INTEGER DEFAULT 30,
    warranty_years INTEGER DEFAULT 2,
    payment_conditions TEXT,
    introductory_text TEXT,
    default_indutifin_pct REAL DEFAULT 40,
    status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'sent', 'approved', 'rejected')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Secciones del presupuesto
CREATE TABLE IF NOT EXISTS budget_sections (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    budget_id TEXT NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
);

-- Conceptos
CREATE TABLE IF NOT EXISTS budget_items (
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
    excluded_from_output INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Materiales del concepto
CREATE TABLE IF NOT EXISTS budget_item_materials (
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

-- Configuración costos indirectos
CREATE TABLE IF NOT EXISTS indirect_cost_configs (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    budget_id TEXT REFERENCES budgets(id),
    config_json TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_budget_folio ON budgets(folio);
CREATE INDEX IF NOT EXISTS idx_budget_status ON budgets(status);
CREATE INDEX IF NOT EXISTS idx_budget_section_budget ON budget_sections(budget_id, display_order);
CREATE INDEX IF NOT EXISTS idx_budget_item_section ON budget_items(section_id, display_order);
CREATE INDEX IF NOT EXISTS idx_budget_item_material_item ON budget_item_materials(budget_item_id, display_order);
CREATE INDEX IF NOT EXISTS idx_material_catalog_name ON material_catalog(name);
CREATE INDEX IF NOT EXISTS idx_material_catalog_category ON material_catalog(category);
