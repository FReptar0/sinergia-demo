import { Router } from 'express';
import { getDb, generateId } from '../db/connection.js';

const router = Router();

// GET /api/catalog/materials?q=cable&category=Cables
router.get('/materials', (req, res) => {
  const db = getDb();
  const { q, category } = req.query;
  const showAll = req.query.all === 'true';
  let sql = 'SELECT * FROM material_catalog WHERE 1=1';
  if (!showAll) {
    sql += ' AND is_active = 1';
  }
  const params = [];

  if (q) {
    sql += ' AND name LIKE ?';
    params.push('%' + q + '%');
  }
  if (category) {
    sql += ' AND category = ?';
    params.push(category);
  }
  sql += ' ORDER BY category, name';

  res.json(db.prepare(sql).all(...params));
});

// POST /api/catalog/materials
router.post('/materials', (req, res) => {
  const db = getDb();
  const id = generateId();
  const { name, category, default_unit, default_unit_cost, supplier } = req.body;

  db.prepare(
    'INSERT INTO material_catalog (id, name, category, default_unit, default_unit_cost, supplier) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, name, category || null, default_unit || null, default_unit_cost || null, supplier || null);

  res.status(201).json(db.prepare('SELECT * FROM material_catalog WHERE id = ?').get(id));
});

// PUT /api/catalog/materials/:id
router.put('/materials/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM material_catalog WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Catalog material not found' });

  const is_active = req.body.is_active ?? existing.is_active;

  db.prepare(
    'UPDATE material_catalog SET name = ?, category = ?, default_unit = ?, default_unit_cost = ?, supplier = ?, is_active = ? WHERE id = ?'
  ).run(
    req.body.name ?? existing.name, req.body.category ?? existing.category,
    req.body.default_unit ?? existing.default_unit, req.body.default_unit_cost ?? existing.default_unit_cost,
    req.body.supplier ?? existing.supplier, is_active, req.params.id
  );

  res.json(db.prepare('SELECT * FROM material_catalog WHERE id = ?').get(req.params.id));
});

export default router;
