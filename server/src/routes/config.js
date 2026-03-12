import { Router } from 'express';
import { getDb } from '../db/connection.js';
import { calculateCrewHourlyRate } from '../services/calculationService.js';

const router = Router();

// GET /api/config/crew-groups
router.get('/crew-groups', (req, res) => {
  const db = getDb();
  const fasar = db.prepare("SELECT value FROM global_config WHERE key = 'fasar'").get()?.value || 1.4682;
  const groups = db.prepare('SELECT * FROM crew_groups WHERE is_active = 1 ORDER BY code').all();

  const result = groups.map(g => {
    const members = db.prepare(
      'SELECT * FROM crew_group_members WHERE crew_group_id = ? ORDER BY display_order'
    ).all(g.id);
    const hourlyRate = calculateCrewHourlyRate(members, fasar, g.hours_per_day);
    return { ...g, members, hourly_rate: hourlyRate };
  });

  res.json(result);
});

// GET /api/config/machinery
router.get('/machinery', (req, res) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM machinery_types WHERE is_active = 1 ORDER BY code').all());
});

// GET /api/config/global
router.get('/global', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM global_config').all();
  const config = {};
  for (const r of rows) config[r.key] = { value: r.value, description: r.description };
  res.json(config);
});

// PUT /api/config/global
router.put('/global', (req, res) => {
  const db = getDb();
  const updates = req.body; // { key: value, ... }
  const stmt = db.prepare("UPDATE global_config SET value = ?, updated_at = datetime('now') WHERE key = ?");
  for (const [key, value] of Object.entries(updates)) {
    stmt.run(value, key);
  }
  // Return updated config
  const rows = db.prepare('SELECT * FROM global_config').all();
  const config = {};
  for (const r of rows) config[r.key] = { value: r.value, description: r.description };
  res.json(config);
});

// GET /api/config/indirect-costs
router.get('/indirect-costs', (req, res) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM indirect_cost_configs ORDER BY created_at DESC LIMIT 1').get();
  if (!row) return res.json(null);
  res.json({ ...row, config: JSON.parse(row.config_json) });
});

// PUT /api/config/crew-groups/:id
router.put('/crew-groups/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM crew_groups WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Crew group not found' });

  const name = req.body.name ?? existing.name;
  const hours_per_day = req.body.hours_per_day ?? existing.hours_per_day;

  db.prepare("UPDATE crew_groups SET name = ?, hours_per_day = ?, updated_at = datetime('now') WHERE id = ?")
    .run(name, hours_per_day, req.params.id);

  const fasar = db.prepare("SELECT value FROM global_config WHERE key = 'fasar'").get()?.value || 1.4682;
  const updated = db.prepare('SELECT * FROM crew_groups WHERE id = ?').get(req.params.id);
  const members = db.prepare('SELECT * FROM crew_group_members WHERE crew_group_id = ? ORDER BY display_order').all(req.params.id);
  const hourlyRate = calculateCrewHourlyRate(members, fasar, updated.hours_per_day);

  res.json({ ...updated, members, hourly_rate: hourlyRate });
});

// PUT /api/config/crew-group-members/:id
router.put('/crew-group-members/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM crew_group_members WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Crew group member not found' });

  const role = req.body.role ?? existing.role;
  const biweekly_salary = req.body.biweekly_salary ?? existing.biweekly_salary;
  const pay_period_days = req.body.pay_period_days ?? existing.pay_period_days;
  const quantity = req.body.quantity ?? existing.quantity;

  db.prepare(
    "UPDATE crew_group_members SET role = ?, biweekly_salary = ?, pay_period_days = ?, quantity = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(role, biweekly_salary, pay_period_days, quantity, req.params.id);

  res.json(db.prepare('SELECT * FROM crew_group_members WHERE id = ?').get(req.params.id));
});

export default router;
