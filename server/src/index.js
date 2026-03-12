import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import budgetsRouter from './routes/budgets.js';
import sectionsRouter from './routes/sections.js';
import itemsRouter from './routes/items.js';
import materialsRouter from './routes/materials.js';
import catalogRouter from './routes/catalog.js';
import configRouter from './routes/config.js';
import pdfRouter from './routes/pdf.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/budgets', budgetsRouter);
app.use('/api', sectionsRouter);
app.use('/api', itemsRouter);
app.use('/api', materialsRouter);
app.use('/api/catalog', catalogRouter);
app.use('/api/config', configRouter);
app.use('/api', pdfRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Static file serving (production) ────────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const clientDist = join(__dirname, '..', '..', 'client', 'dist');

if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // SPA fallback: any non-API route serves index.html
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(join(clientDist, 'index.html'));
    }
  });
}

app.listen(PORT, () => {
  console.log(`Sinergia API running on http://localhost:${PORT}`);
});
