import { getDb } from '../db/connection.js';
import {
  calculateCrewHourlyRate,
  calculateMaterialsCost,
  calculateIntegratedUnitCost,
  calculateSalePrice
} from './calculationService.js';

// ─── Helpers ────────────────────────────────────────────────

export function getGlobalConfig() {
  const db = getDb();
  const rows = db.prepare('SELECT key, value FROM global_config').all();
  const config = {};
  for (const r of rows) config[r.key] = r.value;
  return config;
}

function getCrewGroupWithMembers(db, crewGroupId) {
  if (!crewGroupId) return null;
  const group = db.prepare('SELECT * FROM crew_groups WHERE id = ?').get(crewGroupId);
  if (!group) return null;
  group.members = db.prepare(
    'SELECT * FROM crew_group_members WHERE crew_group_id = ? ORDER BY display_order'
  ).all(crewGroupId);
  return group;
}

function getMachineryType(db, machineryTypeId) {
  if (!machineryTypeId) return null;
  return db.prepare('SELECT * FROM machinery_types WHERE id = ?').get(machineryTypeId);
}

export function enrichItem(item, globalConfig) {
  const db = getDb();

  // Materials
  const materials = db.prepare(
    'SELECT * FROM budget_item_materials WHERE budget_item_id = ? ORDER BY display_order'
  ).all(item.id);

  const materialCost = calculateMaterialsCost(materials);

  // Crew
  let crewHourlyRate = 0;
  let crewGroup = null;
  if (item.crew_group_id) {
    crewGroup = getCrewGroupWithMembers(db, item.crew_group_id);
    if (crewGroup) {
      crewHourlyRate = calculateCrewHourlyRate(
        crewGroup.members, globalConfig.fasar, crewGroup.hours_per_day
      );
    }
  }

  // Machinery
  let machineryRate = 0;
  let machineryType = null;
  if (item.machinery_type_id) {
    machineryType = getMachineryType(db, item.machinery_type_id);
    if (machineryType) machineryRate = machineryType.hourly_rate;
  }

  const laborCost = item.labor_hours_per_unit * crewHourlyRate;
  const machineryCost = item.machinery_hours_per_unit * machineryRate;
  const cui = calculateIntegratedUnitCost(
    materialCost, item.labor_hours_per_unit, crewHourlyRate,
    item.machinery_hours_per_unit, machineryRate
  );

  const indutifinPct = item.indutifin_override ?? globalConfig.default_indutifin_pct;
  const saleUnitPrice = item.quantity > 0 ? calculateSalePrice(cui, indutifinPct) : 0;
  const saleTotalPrice = saleUnitPrice * item.quantity;

  return {
    ...item,
    materials,
    crew_group: crewGroup ? { id: crewGroup.id, code: crewGroup.code, name: crewGroup.name, hourly_rate: crewHourlyRate } : null,
    machinery_type: machineryType ? { id: machineryType.id, code: machineryType.code, name: machineryType.name, hourly_rate: machineryType.hourly_rate } : null,
    calculated: {
      material_cost: materialCost,
      labor_cost: laborCost,
      machinery_cost: machineryCost,
      integrated_unit_cost: cui,
      indutifin_pct: indutifinPct,
      sale_unit_price: saleUnitPrice,
      sale_total_price: saleTotalPrice
    }
  };
}

export function enrichBudget(budget) {
  const db = getDb();
  const globalConfig = getGlobalConfig();

  const sections = db.prepare(
    'SELECT * FROM budget_sections WHERE budget_id = ? ORDER BY display_order'
  ).all(budget.id);

  let budgetSubtotal = 0;

  const enrichedSections = sections.map(section => {
    const items = db.prepare(
      'SELECT * FROM budget_items WHERE section_id = ? ORDER BY display_order'
    ).all(section.id);

    const enrichedItems = items.map(item => enrichItem(item, globalConfig));

    const sectionSubtotal = enrichedItems.reduce(
      (sum, item) => sum + item.calculated.sale_total_price, 0
    );
    budgetSubtotal += sectionSubtotal;

    return {
      ...section,
      items: enrichedItems,
      subtotal: sectionSubtotal
    };
  });

  const iva = budgetSubtotal * globalConfig.iva_rate;
  const total = budgetSubtotal + iva;

  return {
    ...budget,
    sections: enrichedSections,
    totals: {
      subtotal: budgetSubtotal,
      iva_rate: globalConfig.iva_rate,
      iva,
      total
    }
  };
}
