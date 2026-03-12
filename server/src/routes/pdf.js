import { Router } from 'express';
import { getDb } from '../db/connection.js';
import { enrichBudget } from '../services/budgetService.js';
import { generatePdfHtml } from '../lib/pdfTemplate.js';

const router = Router();

let browser = null;
async function getBrowser() {
  if (!browser || !browser.isConnected()) {
    const puppeteer = await import('puppeteer');
    const launchOptions = {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    };
    // Use system Chromium in Docker (set via PUPPETEER_EXECUTABLE_PATH)
    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
      launchOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
    }
    browser = await puppeteer.default.launch(launchOptions);
  }
  return browser;
}

// GET /api/budgets/:id/pdf — Generate PDF for a budget
router.get('/budgets/:id/pdf', async (req, res) => {
  try {
    const db = getDb();
    const budget = db.prepare('SELECT * FROM budgets WHERE id = ?').get(req.params.id);
    if (!budget) return res.status(404).json({ error: 'Budget not found' });

    const enriched = enrichBudget(budget);
    const html = generatePdfHtml(enriched);

    const browserInstance = await getBrowser();
    const page = await browserInstance.newPage();

    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfUint8 = await page.pdf({
      format: 'Letter',
      printBackground: true,
      margin: { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' }
    });

    await page.close();

    // Puppeteer returns Uint8Array — convert to Buffer for Express
    const pdfBuffer = Buffer.from(pdfUint8);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="Presupuesto-${budget.folio}.pdf"`,
      'Content-Length': pdfBuffer.length
    });
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF generation error:', err);
    res.status(500).json({ error: 'Failed to generate PDF', details: err.message });
  }
});

export default router;
