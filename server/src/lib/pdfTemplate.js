import { numberToWords } from './numberToWords.js';

function fmtCurrency(n) {
  if (n == null) n = 0;
  return '$ ' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtDate(str) {
  if (!str) return '';
  const [y, m, d] = str.split('-');
  return `${d}/${m}/${y}`;
}

function escHtml(s) {
  if (!s) return '';
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Generates a full HTML document for PDF rendering of a Sinergia budget.
 *
 * @param {object} budget - A fully enriched budget object (from enrichBudget)
 * @returns {string} Complete HTML string with inline CSS
 */
export function generatePdfHtml(budget) {
  const { sections = [], totals = {} } = budget;

  // Filter out excluded items and recalculate section/budget totals for PDF output
  let pdfSubtotal = 0;
  const pdfSections = sections.map(section => {
    const visibleItems = (section.items || []).filter(item => !item.excluded_from_output);
    const sectionSubtotal = visibleItems.reduce(
      (sum, item) => sum + (item.calculated?.sale_total_price || 0), 0
    );
    pdfSubtotal += sectionSubtotal;
    return {
      ...section,
      items: visibleItems,
      subtotal: sectionSubtotal
    };
  }).filter(section => section.items.length > 0);

  const ivaRate = totals.iva_rate || 0.16;
  const pdfIva = pdfSubtotal * ivaRate;
  const pdfTotal = pdfSubtotal + pdfIva;

  // Build section rows HTML
  let tableRows = '';
  for (const section of pdfSections) {
    // Section header row
    tableRows += `
      <tr>
        <td colspan="6" style="background: #e5e7eb; padding: 8px; font-weight: 600; font-size: 13px;">
          ${escHtml(section.name)}
        </td>
      </tr>`;

    // Item rows
    section.items.forEach((item, idx) => {
      const calc = item.calculated || {};
      const bgColor = idx % 2 === 0 ? '#ffffff' : '#f9fafb';
      tableRows += `
      <tr style="background: ${bgColor};">
        <td style="padding: 6px 8px; text-align: center;">${escHtml(item.item_number)}</td>
        <td style="padding: 6px 8px; text-align: left;">${escHtml(item.description)}</td>
        <td style="padding: 6px 8px; text-align: center;">${escHtml(item.unit)}</td>
        <td style="padding: 6px 8px; text-align: right; font-family: 'Courier New', monospace;">${Number(item.quantity).toFixed(2)}</td>
        <td style="padding: 6px 8px; text-align: right; font-family: 'Courier New', monospace;">${fmtCurrency(calc.sale_unit_price)}</td>
        <td style="padding: 6px 8px; text-align: right; font-family: 'Courier New', monospace;">${fmtCurrency(calc.sale_total_price)}</td>
      </tr>`;
    });

    // Section subtotal row
    tableRows += `
      <tr style="border-top: 1px solid #d1d5db;">
        <td colspan="4"></td>
        <td style="padding: 8px; text-align: right; font-size: 13px; font-weight: 600;">Subtotal ${escHtml(section.name)}:</td>
        <td style="padding: 8px; text-align: right; font-family: 'Courier New', monospace; font-weight: 600; font-size: 13px;">${fmtCurrency(section.subtotal)}</td>
      </tr>`;
  }

  // Introductory text block
  const introBlock = budget.introductory_text
    ? `<div style="margin-top: 24px; font-size: 13px; line-height: 1.6; color: #374151;">
        ${escHtml(budget.introductory_text).replace(/\n/g, '<br>')}
      </div>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 14px;
      color: #111827;
      background: #fff;
      line-height: 1.4;
    }
    .page {
      padding: 0;
    }

    /* Header */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .header-left h1 {
      font-size: 20px;
      font-weight: bold;
      color: #F7941D;
      margin: 0;
    }
    .header-left p {
      font-size: 13px;
      color: #4b5563;
      margin: 2px 0;
    }
    .header-left .city {
      font-size: 12px;
      color: #6b7280;
    }
    .header-right {
      text-align: right;
    }
    .header-right .folio {
      font-size: 18px;
      font-weight: bold;
    }
    .header-right .date {
      font-size: 13px;
      color: #4b5563;
    }

    /* Client info */
    .client-info {
      margin-top: 24px;
      border-top: 1px solid #d1d5db;
      padding-top: 12px;
    }
    .client-info p {
      margin: 4px 0;
    }
    .client-info .label {
      font-weight: 600;
    }
    .client-info .desc {
      font-size: 13px;
    }

    /* Items table */
    .items-table {
      margin-top: 20px;
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    .items-table thead tr {
      background: #1f2937;
      color: #fff;
    }
    .items-table th {
      padding: 8px;
      font-size: 11px;
      text-transform: uppercase;
      font-weight: 600;
    }
    .items-table th.center { text-align: center; }
    .items-table th.left { text-align: left; }
    .items-table th.right { text-align: right; }

    /* Totals */
    .totals-block {
      margin-top: 16px;
      border-top: 1px solid #d1d5db;
      padding-top: 16px;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      width: 280px;
      font-size: 14px;
      margin-bottom: 4px;
    }
    .total-row .label { font-weight: 600; }
    .total-row .value { font-family: 'Courier New', monospace; }
    .total-row.grand {
      font-size: 20px;
      font-weight: bold;
      color: #F7941D;
      margin-top: 4px;
    }
    .amount-words {
      margin-top: 12px;
      font-size: 11px;
      font-style: italic;
      color: #374151;
      width: 100%;
    }

    /* Conditions */
    .conditions {
      margin-top: 32px;
      border-top: 1px solid #d1d5db;
      padding-top: 16px;
      font-size: 13px;
      color: #374151;
    }
    .conditions .title { font-weight: 600; margin-bottom: 8px; }
    .conditions ul {
      list-style: disc;
      padding-left: 20px;
    }
    .conditions li { margin-bottom: 4px; }

    /* Signature */
    .signature {
      margin-top: 64px;
      text-align: center;
    }
    .signature .att {
      font-size: 13px;
    }
    .signature .line {
      border-bottom: 1px solid #9ca3af;
      width: 250px;
      margin: 48px auto 0;
    }
    .signature .name {
      font-weight: 600;
      margin-top: 8px;
    }
    .signature .company {
      font-size: 13px;
      color: #6b7280;
    }
  </style>
</head>
<body>
  <div class="page">
    <!-- Header -->
    <div class="header">
      <div class="header-left">
        <h1>SINERGIA INGENIER&Iacute;A TOTAL</h1>
        <p>ING. OMAR DOM&Iacute;NGUEZ IBARRA</p>
        <p class="city">La Paz, B.C.S.</p>
      </div>
      <div class="header-right">
        <p class="folio">PRESUPUESTO No. ${escHtml(budget.folio)}</p>
        <p class="date">${fmtDate(budget.date)}</p>
      </div>
    </div>

    <!-- Client Info -->
    <div class="client-info">
      <p><span class="label">CLIENTE:</span> ${escHtml(budget.client_name)}</p>
      <p class="desc"><span class="label">DESCRIPCI&Oacute;N:</span> ${escHtml(budget.project_description)}</p>
    </div>

    <!-- Introductory Text -->
    ${introBlock}

    <!-- Items Table -->
    <table class="items-table">
      <thead>
        <tr>
          <th class="center" style="width: 40px;">Cs</th>
          <th class="left">Descripci&oacute;n</th>
          <th class="center" style="width: 50px;">Und</th>
          <th class="right" style="width: 60px; font-family: 'Courier New', monospace;">Cant</th>
          <th class="right" style="width: 110px; font-family: 'Courier New', monospace;">P. Unitario</th>
          <th class="right" style="width: 110px; font-family: 'Courier New', monospace;">P. Total</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
      </tbody>
    </table>

    <!-- Totals -->
    <div class="totals-block">
      <div class="total-row">
        <span class="label">SUBTOTAL:</span>
        <span class="value">${fmtCurrency(pdfSubtotal)}</span>
      </div>
      <div class="total-row">
        <span class="label">IVA (16%):</span>
        <span class="value">${fmtCurrency(pdfIva)}</span>
      </div>
      <div class="total-row grand">
        <span>TOTAL:</span>
        <span class="value">${fmtCurrency(pdfTotal)}</span>
      </div>
      <p class="amount-words">CANTIDAD CON LETRA: ${escHtml(numberToWords(pdfTotal))}</p>
    </div>

    <!-- Conditions -->
    <div class="conditions">
      <p class="title">CONDICIONES:</p>
      <ul>
        <li>Tiempo de entrega: ${escHtml(budget.delivery_time)}</li>
        <li>Vigencia: ${budget.validity_days || 30} d&iacute;as</li>
        <li>Garant&iacute;a: ${budget.warranty_years || 2} ${(budget.warranty_years || 2) === 1 ? 'a&ntilde;o' : 'a&ntilde;os'}</li>
        <li>Condiciones de pago: ${escHtml(budget.payment_conditions)}</li>
      </ul>
    </div>

    <!-- Signature -->
    <div class="signature">
      <p class="att">ATENTAMENTE</p>
      <div class="line"></div>
      <p class="name">ING. OMAR DOM&Iacute;NGUEZ IBARRA</p>
      <p class="company">SINERGIA INGENIER&Iacute;A TOTAL</p>
    </div>
  </div>
</body>
</html>`;

  return html;
}
