import { Router } from 'express';
import { getDb, generateId } from '../db/connection.js';
import { enrichBudget } from '../services/budgetService.js';

const router = Router();

// ─── Routes ─────────────────────────────────────────────────

// GET /api/budgets — List all budgets with summary totals
router.get('/', (req, res) => {
  const db = getDb();
  const budgets = db.prepare(
    'SELECT * FROM budgets ORDER BY created_at DESC'
  ).all();

  const result = budgets.map(budget => {
    const enriched = enrichBudget(budget);
    return {
      id: enriched.id,
      folio: enriched.folio,
      date: enriched.date,
      client_name: enriched.client_name,
      project_description: enriched.project_description,
      status: enriched.status,
      delivery_time: enriched.delivery_time,
      validity_days: enriched.validity_days,
      warranty_years: enriched.warranty_years,
      payment_conditions: enriched.payment_conditions,
      default_indutifin_pct: enriched.default_indutifin_pct,
      introductory_text: enriched.introductory_text,
      sections: enriched.sections,
      totals: enriched.totals,
      created_at: enriched.created_at,
      updated_at: enriched.updated_at
    };
  });

  res.json(result);
});

// GET /api/budgets/:id — Full budget with all nested data
router.get('/:id', (req, res) => {
  const db = getDb();
  const budget = db.prepare('SELECT * FROM budgets WHERE id = ?').get(req.params.id);
  if (!budget) return res.status(404).json({ error: 'Budget not found' });

  const enriched = enrichBudget(budget);
  res.json(enriched);
});

// POST /api/budgets — Create budget
router.post('/', (req, res) => {
  const db = getDb();
  const id = generateId();
  const { folio, date, client_name, project_description, delivery_time, validity_days, warranty_years, payment_conditions, default_indutifin_pct, introductory_text } = req.body;

  db.prepare(
    `INSERT INTO budgets (id, folio, date, client_name, project_description, delivery_time, validity_days, warranty_years, payment_conditions, default_indutifin_pct, introductory_text)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, folio, date, client_name, project_description, delivery_time, validity_days || 30, warranty_years || 2, payment_conditions, default_indutifin_pct || 40, introductory_text || null);

  const budget = db.prepare('SELECT * FROM budgets WHERE id = ?').get(id);
  res.status(201).json(enrichBudget(budget));
});

// PUT /api/budgets/:id — Update budget
router.put('/:id', (req, res) => {
  const db = getDb();
  const budget = db.prepare('SELECT * FROM budgets WHERE id = ?').get(req.params.id);
  if (!budget) return res.status(404).json({ error: 'Budget not found' });

  const { folio, date, client_name, project_description, delivery_time, validity_days, warranty_years, payment_conditions, default_indutifin_pct, introductory_text, status } = req.body;

  db.prepare(
    `UPDATE budgets SET folio = ?, date = ?, client_name = ?, project_description = ?, delivery_time = ?, validity_days = ?, warranty_years = ?, payment_conditions = ?, default_indutifin_pct = ?, introductory_text = ?, status = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    folio ?? budget.folio, date ?? budget.date, client_name ?? budget.client_name,
    project_description ?? budget.project_description, delivery_time ?? budget.delivery_time,
    validity_days ?? budget.validity_days, warranty_years ?? budget.warranty_years,
    payment_conditions ?? budget.payment_conditions, default_indutifin_pct ?? budget.default_indutifin_pct,
    introductory_text ?? budget.introductory_text, status ?? budget.status, req.params.id
  );

  const updated = db.prepare('SELECT * FROM budgets WHERE id = ?').get(req.params.id);
  res.json(enrichBudget(updated));
});

// DELETE /api/budgets/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM budgets WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Budget not found' });
  res.json({ success: true });
});

// POST /api/budgets/:id/duplicate — Duplicate budget
router.post('/:id/duplicate', (req, res) => {
  const db = getDb();
  const original = db.prepare('SELECT * FROM budgets WHERE id = ?').get(req.params.id);
  if (!original) return res.status(404).json({ error: 'Budget not found' });

  const newBudgetId = generateId();
  const newFolio = req.body.folio || original.folio + '-copia';

  db.prepare(
    `INSERT INTO budgets (id, folio, date, client_name, project_description, delivery_time, validity_days, warranty_years, payment_conditions, default_indutifin_pct, introductory_text, status)
     VALUES (?, ?, date('now'), ?, ?, ?, ?, ?, ?, ?, ?, 'draft')`
  ).run(newBudgetId, newFolio, original.client_name, original.project_description, original.delivery_time, original.validity_days, original.warranty_years, original.payment_conditions, original.default_indutifin_pct, original.introductory_text);

  // Copy sections, items, materials
  const sections = db.prepare('SELECT * FROM budget_sections WHERE budget_id = ? ORDER BY display_order').all(req.params.id);
  for (const section of sections) {
    const newSectionId = generateId();
    db.prepare('INSERT INTO budget_sections (id, budget_id, name, display_order) VALUES (?, ?, ?, ?)').run(newSectionId, newBudgetId, section.name, section.display_order);

    const items = db.prepare('SELECT * FROM budget_items WHERE section_id = ? ORDER BY display_order').all(section.id);
    for (const item of items) {
      const newItemId = generateId();
      db.prepare(
        `INSERT INTO budget_items (id, section_id, item_number, description, unit, quantity, crew_group_id, labor_hours_per_unit, machinery_type_id, machinery_hours_per_unit, indutifin_override, display_order, excluded_from_output)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(newItemId, newSectionId, item.item_number, item.description, item.unit, item.quantity, item.crew_group_id, item.labor_hours_per_unit, item.machinery_type_id, item.machinery_hours_per_unit, item.indutifin_override, item.display_order, item.excluded_from_output);

      const materials = db.prepare('SELECT * FROM budget_item_materials WHERE budget_item_id = ? ORDER BY display_order').all(item.id);
      for (const mat of materials) {
        db.prepare(
          'INSERT INTO budget_item_materials (id, budget_item_id, description, quantity, unit_cost, is_supplies, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).run(generateId(), newItemId, mat.description, mat.quantity, mat.unit_cost, mat.is_supplies, mat.display_order);
      }
    }
  }

  const newBudget = db.prepare('SELECT * FROM budgets WHERE id = ?').get(newBudgetId);
  res.status(201).json(enrichBudget(newBudget));
});

export default router;
