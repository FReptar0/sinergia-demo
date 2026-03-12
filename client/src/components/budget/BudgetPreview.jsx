import { formatCurrency, formatDate } from '../../lib/formatters';
import { numberToWords } from '../../lib/numberToWords';

/**
 * BudgetPreview — Formal document preview of a Sinergia budget/quotation.
 *
 * Renders a print-friendly "paper" view with header, client info,
 * itemized table grouped by section, totals, conditions, and signature block.
 */
export default function BudgetPreview({ budget }) {
  if (!budget) {
    return (
      <div className="text-center py-20 text-gray-400">
        No se encontró el presupuesto.
      </div>
    );
  }

  const { sections = [], totals = {} } = budget;

  // Filter out excluded items and recalculate totals for preview
  const visibleSections = sections.map(section => {
    const visibleItems = (section.items || []).filter(item => !item.excluded_from_output);
    const sectionSubtotal = visibleItems.reduce(
      (sum, item) => sum + (item.calculated?.sale_total_price || 0), 0
    );
    return { ...section, items: visibleItems, subtotal: sectionSubtotal };
  }).filter(section => section.items.length > 0);

  const visibleSubtotal = visibleSections.reduce((sum, s) => sum + s.subtotal, 0);
  const visibleIva = visibleSubtotal * (totals.iva_rate || 0.16);
  const visibleTotal = visibleSubtotal + visibleIva;

  return (
    <div className="bg-white shadow-lg max-w-4xl mx-auto p-6 sm:p-10 lg:p-16 my-4 sm:my-8 print:shadow-none print:my-0 text-gray-900">
      {/* ── 1. Header ─────────────────────────────────────── */}
      <header className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-xl font-bold" style={{ color: '#F7941D' }}>
            SINERGIA INGENIERÍA TOTAL
          </h1>
          <p className="text-sm text-gray-600">ING. OMAR DOMÍNGUEZ IBARRA</p>
          <p className="text-xs text-gray-500">La Paz, B.C.S.</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold">PRESUPUESTO No. {budget.folio}</p>
          <p className="text-sm text-gray-600">{formatDate(budget.date)}</p>
        </div>
      </header>

      {/* ── 2. Client Info ────────────────────────────────── */}
      <section className="mt-8 border-t pt-4">
        <p>
          <span className="font-semibold">CLIENTE:</span> {budget.client_name}
        </p>
        <p className="text-sm">
          <span className="font-semibold">DESCRIPCIÓN:</span>{' '}
          {budget.project_description}
        </p>
      </section>

      {/* ── 2b. Introductory Text ───────────────────────── */}
      {budget.introductory_text && (
        <p className="mt-6 text-sm italic text-gray-700">{budget.introductory_text}</p>
      )}

      {/* ── 3. Items Table ────────────────────────────────── */}
      <div className="overflow-x-auto">
      <table className="mt-6 w-full border-collapse text-sm min-w-[600px]">
        <thead>
          <tr className="bg-gray-800 text-white text-xs uppercase">
            <th className="px-2 py-2 text-center w-12">Cs</th>
            <th className="px-2 py-2 text-left">Descripción</th>
            <th className="px-2 py-2 text-center w-14">Und</th>
            <th className="px-2 py-2 text-right w-16 font-mono">Cant</th>
            <th className="px-2 py-2 text-right w-28 font-mono">P. Unitario</th>
            <th className="px-2 py-2 text-right w-28 font-mono">P. Total</th>
          </tr>
        </thead>

        <tbody>
          {visibleSections.map((section, sIdx) => (
            <SectionBlock key={sIdx} section={section} />
          ))}
        </tbody>
      </table>
      </div>

      {/* ── 4. Totals ─────────────────────────────────────── */}
      <div className="mt-4 border-t pt-4">
        {/* Right-aligned totals */}
        <div className="flex flex-col items-end gap-1">
          <div className="flex justify-between w-72 text-sm">
            <span className="font-semibold">SUBTOTAL:</span>
            <span className="font-mono">{formatCurrency(visibleSubtotal)}</span>
          </div>
          <div className="flex justify-between w-72 text-sm">
            <span className="font-semibold">IVA (16%):</span>
            <span className="font-mono">{formatCurrency(visibleIva)}</span>
          </div>
          <div className="flex justify-between w-72 text-xl font-bold" style={{ color: '#F7941D' }}>
            <span>TOTAL:</span>
            <span className="font-mono">{formatCurrency(visibleTotal)}</span>
          </div>
        </div>

        {/* Cantidad con letra */}
        <p className="mt-3 text-xs italic text-gray-700">
          CANTIDAD CON LETRA: {numberToWords(visibleTotal)}
        </p>
      </div>

      {/* ── 5. Conditions ─────────────────────────────────── */}
      <section className="mt-8 border-t pt-4 text-sm text-gray-700">
        <p className="font-semibold mb-2">CONDICIONES:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Tiempo de entrega: {budget.delivery_time}</li>
          <li>Vigencia: {budget.validity_days} días</li>
          <li>Garantía: {budget.warranty_years} {budget.warranty_years === 1 ? 'año' : 'años'}</li>
          <li>Condiciones de pago: {budget.payment_conditions}</li>
        </ul>
      </section>

      {/* ── 6. Signature ──────────────────────────────────── */}
      <div className="mt-16 text-center">
        <p className="text-sm">ATENTAMENTE</p>
        <div className="border-b border-gray-400 w-64 mx-auto mt-12" />
        <p className="font-semibold mt-2">ING. OMAR DOMÍNGUEZ IBARRA</p>
        <p className="text-sm text-gray-500">SINERGIA INGENIERÍA TOTAL</p>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Internal sub-components                                      */
/* ────────────────────────────────────────────────────────────── */

/**
 * Renders all rows for one section: header, items, and subtotal.
 */
function SectionBlock({ section }) {
  const { name, items = [], subtotal } = section;

  return (
    <>
      {/* Section header */}
      <tr className="bg-gray-200">
        <td colSpan={6} className="px-2 py-2 font-semibold text-sm">
          {name}
        </td>
      </tr>

      {/* Item rows */}
      {items.map((item, idx) => {
        const calc = item.calculated || {};
        const rowBg = idx % 2 === 0 ? 'bg-white' : 'bg-gray-50';

        return (
          <tr key={item.item_number ?? idx} className={rowBg}>
            <td className="px-2 py-1.5 text-center">{item.item_number}</td>
            <td className="px-2 py-1.5 text-left">{item.description}</td>
            <td className="px-2 py-1.5 text-center">{item.unit}</td>
            <td className="px-2 py-1.5 text-right font-mono">
              {Number(item.quantity).toFixed(2)}
            </td>
            <td className="px-2 py-1.5 text-right font-mono">
              {formatCurrency(calc.sale_unit_price)}
            </td>
            <td className="px-2 py-1.5 text-right font-mono">
              {formatCurrency(calc.sale_total_price)}
            </td>
          </tr>
        );
      })}

      {/* Section subtotal */}
      <tr className="border-t">
        <td colSpan={4} />
        <td className="px-2 py-2 text-right text-sm font-semibold">
          Subtotal {name}:
        </td>
        <td className="px-2 py-2 text-right font-mono font-semibold text-sm">
          {formatCurrency(subtotal)}
        </td>
      </tr>
    </>
  );
}
