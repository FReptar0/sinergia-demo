import { Router } from 'express';
import { getDb, generateId } from '../db/connection.js';

const router = Router();

// POST /api/budgets/:budgetId/sections
router.post('/budgets/:budgetId/sections', (req, res) => {
  const db = getDb();
  const budget = db.prepare('SELECT id FROM budgets WHERE id = ?').get(req.params.budgetId);
  if (!budget) return res.status(404).json({ error: 'Budget not found' });

  const maxOrder = db.prepare(
    'SELECT COALESCE(MAX(display_order), 0) as max FROM budget_sections WHERE budget_id = ?'
  ).get(req.params.budgetId);

  const id = generateId();
  db.prepare(
    'INSERT INTO budget_sections (id, budget_id, name, display_order) VALUES (?, ?, ?, ?)'
  ).run(id, req.params.budgetId, req.body.name || 'Nueva Sección', maxOrder.max + 1);

  const section = db.prepare('SELECT * FROM budget_sections WHERE id = ?').get(id);
  res.status(201).json(section);
});

// PUT /api/sections/:id
router.put('/sections/:id', (req, res) => {
  const db = getDb();
  const section = db.prepare('SELECT * FROM budget_sections WHERE id = ?').get(req.params.id);
  if (!section) return res.status(404).json({ error: 'Section not found' });

  db.prepare(
    'UPDATE budget_sections SET name = ?, display_order = ? WHERE id = ?'
  ).run(req.body.name ?? section.name, req.body.display_order ?? section.display_order, req.params.id);

  res.json(db.prepare('SELECT * FROM budget_sections WHERE id = ?').get(req.params.id));
});

// DELETE /api/sections/:id
router.delete('/sections/:id', (req, res) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM budget_sections WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Section not found' });
  res.json({ success: true });
});

export default router;
