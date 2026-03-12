import { Router } from 'express';
import { getDb, generateId } from '../db/connection.js';

const router = Router();

// POST /api/sections/:sectionId/items
router.post('/sections/:sectionId/items', (req, res) => {
  const db = getDb();
  const section = db.prepare('SELECT id FROM budget_sections WHERE id = ?').get(req.params.sectionId);
  if (!section) return res.status(404).json({ error: 'Section not found' });

  const maxOrder = db.prepare(
    'SELECT COALESCE(MAX(display_order), 0) as max FROM budget_items WHERE section_id = ?'
  ).get(req.params.sectionId);
  const maxItemNum = db.prepare(
    'SELECT COALESCE(MAX(item_number), 0) as max FROM budget_items WHERE section_id = ?'
  ).get(req.params.sectionId);

  const id = generateId();
  const { description, unit, quantity, crew_group_id, labor_hours_per_unit, machinery_type_id, machinery_hours_per_unit, indutifin_override } = req.body;

  db.prepare(
    `INSERT INTO budget_items (id, section_id, item_number, description, unit, quantity, crew_group_id, labor_hours_per_unit, machinery_type_id, machinery_hours_per_unit, indutifin_override, display_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, req.params.sectionId, maxItemNum.max + 1, description || 'Nuevo concepto', unit || 'PZA', quantity || 1, crew_group_id || null, labor_hours_per_unit || 0, machinery_type_id || null, machinery_hours_per_unit || 0, indutifin_override ?? null, maxOrder.max + 1);

  res.status(201).json(db.prepare('SELECT * FROM budget_items WHERE id = ?').get(id));
});

// PUT /api/items/:id
router.put('/items/:id', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT * FROM budget_items WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const { description, unit, quantity, crew_group_id, labor_hours_per_unit, machinery_type_id, machinery_hours_per_unit, indutifin_override, display_order, excluded_from_output } = req.body;

  db.prepare(
    `UPDATE budget_items SET description = ?, unit = ?, quantity = ?, crew_group_id = ?, labor_hours_per_unit = ?, machinery_type_id = ?, machinery_hours_per_unit = ?, indutifin_override = ?, display_order = ?, excluded_from_output = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    description ?? item.description, unit ?? item.unit, quantity ?? item.quantity,
    crew_group_id !== undefined ? crew_group_id : item.crew_group_id,
    labor_hours_per_unit ?? item.labor_hours_per_unit,
    machinery_type_id !== undefined ? machinery_type_id : item.machinery_type_id,
    machinery_hours_per_unit ?? item.machinery_hours_per_unit,
    indutifin_override !== undefined ? indutifin_override : item.indutifin_override,
    display_order ?? item.display_order,
    excluded_from_output !== undefined ? excluded_from_output : item.excluded_from_output,
    req.params.id
  );

  res.json(db.prepare('SELECT * FROM budget_items WHERE id = ?').get(req.params.id));
});

// DELETE /api/items/:id
router.delete('/items/:id', (req, res) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM budget_items WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Item not found' });
  res.json({ success: true });
});

export default router;
