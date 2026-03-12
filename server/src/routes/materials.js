import { Router } from 'express';
import { getDb, generateId } from '../db/connection.js';

const router = Router();

// GET /api/items/:itemId/materials
router.get('/items/:itemId/materials', (req, res) => {
  const db = getDb();
  const materials = db.prepare(
    'SELECT * FROM budget_item_materials WHERE budget_item_id = ? ORDER BY display_order'
  ).all(req.params.itemId);
  res.json(materials);
});

// POST /api/items/:itemId/materials
router.post('/items/:itemId/materials', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT id FROM budget_items WHERE id = ?').get(req.params.itemId);
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const maxOrder = db.prepare(
    'SELECT COALESCE(MAX(display_order), 0) as max FROM budget_item_materials WHERE budget_item_id = ?'
  ).get(req.params.itemId);

  const id = generateId();
  const { description, quantity, unit_cost, is_supplies, catalog_material_id } = req.body;

  db.prepare(
    'INSERT INTO budget_item_materials (id, budget_item_id, catalog_material_id, description, quantity, unit_cost, is_supplies, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, req.params.itemId, catalog_material_id || null, description || '', quantity || 0, unit_cost || 0, is_supplies ? 1 : 0, maxOrder.max + 1);

  res.status(201).json(db.prepare('SELECT * FROM budget_item_materials WHERE id = ?').get(id));
});

// PUT /api/materials/:id
router.put('/materials/:id', (req, res) => {
  const db = getDb();
  const mat = db.prepare('SELECT * FROM budget_item_materials WHERE id = ?').get(req.params.id);
  if (!mat) return res.status(404).json({ error: 'Material not found' });

  db.prepare(
    'UPDATE budget_item_materials SET description = ?, quantity = ?, unit_cost = ?, is_supplies = ?, display_order = ? WHERE id = ?'
  ).run(
    req.body.description ?? mat.description, req.body.quantity ?? mat.quantity,
    req.body.unit_cost ?? mat.unit_cost, req.body.is_supplies !== undefined ? (req.body.is_supplies ? 1 : 0) : mat.is_supplies,
    req.body.display_order ?? mat.display_order, req.params.id
  );

  res.json(db.prepare('SELECT * FROM budget_item_materials WHERE id = ?').get(req.params.id));
});

// DELETE /api/materials/:id
router.delete('/materials/:id', (req, res) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM budget_item_materials WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Material not found' });
  res.json({ success: true });
});

export default router;
