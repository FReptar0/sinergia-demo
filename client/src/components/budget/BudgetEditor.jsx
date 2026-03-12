import { updateBudget, updateSection, createSection } from '../../lib/api';
import BudgetSection from './BudgetSection';
import CurrencyDisplay from '../shared/CurrencyDisplay';
import InlineEdit from '../shared/InlineEdit';
import { formatCurrency, formatDate } from '../../lib/formatters';

export default function BudgetEditor({ budget, crewGroups, machineryTypes, onRefresh }) {
  if (!budget) return null;

  const { totals = {} } = budget;

  // Compute cost breakdown across all items
  const costBreakdown = { materials: 0, labor: 0, machinery: 0 };
  for (const section of budget.sections || []) {
    for (const item of section.items || []) {
      const calc = item.calculated || {};
      const qty = item.quantity || 0;
      costBreakdown.materials += (calc.material_cost || 0) * qty;
      costBreakdown.labor += (calc.labor_cost || 0) * qty;
      costBreakdown.machinery += (calc.machinery_cost || 0) * qty;
    }
  }
  costBreakdown.directCost = costBreakdown.materials + costBreakdown.labor + costBreakdown.machinery;
  const realIndutifin = costBreakdown.directCost > 0
    ? ((totals.subtotal - costBreakdown.directCost) / costBreakdown.directCost * 100)
    : 0;

  const handleUpdateField = (field) => async (val) => {
    const oldValue = budget[field];
    await updateBudget(budget.id, { [field]: val });
    onRefresh(async () => { await updateBudget(budget.id, { [field]: oldValue }); });
  };

  const handleAddSection = async () => {
    await createSection(budget.id, { name: 'Nueva Sección' });
    onRefresh();
  };

  const handleMoveSection = async (index, direction) => {
    const sections = budget.sections;
    const a = sections[index];
    const b = sections[index + direction];
    await updateSection(a.id, { display_order: b.display_order });
    await updateSection(b.id, { display_order: a.display_order });
    onRefresh();
  };

  return (
    <div>
      {/* General data card */}
      <div className="bg-white rounded-lg shadow-sm border p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Folio */}
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1">Folio</label>
            <InlineEdit
              value={budget.folio}
              onSave={handleUpdateField('folio')}
              className="font-mono font-semibold"
            />
          </div>

          {/* Fecha */}
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1">Fecha</label>
            <InlineEdit
              value={budget.date}
              onSave={handleUpdateField('date')}
              type="text"
              formatDisplay={formatDate}
            />
          </div>

          {/* Cliente */}
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1">Cliente</label>
            <InlineEdit
              value={budget.client_name}
              onSave={handleUpdateField('client_name')}
              className="font-semibold"
            />
          </div>

          {/* Obra */}
          <div className="col-span-2">
            <label className="block text-xs text-gray-500 uppercase mb-1">Obra</label>
            <InlineEdit
              value={budget.project_description}
              onSave={handleUpdateField('project_description')}
            />
          </div>

          {/* INDUTIFIN % */}
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1">INDUTIFIN %</label>
            <InlineEdit
              value={budget.default_indutifin_pct}
              onSave={handleUpdateField('default_indutifin_pct')}
              type="number"
              formatDisplay={(v) => `${v}%`}
            />
          </div>

          {/* Tiempo de Entrega */}
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1">Tiempo de Entrega</label>
            <InlineEdit
              value={budget.delivery_time}
              onSave={handleUpdateField('delivery_time')}
            />
          </div>

          {/* Condiciones de Pago */}
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1">Condiciones de Pago</label>
            <InlineEdit
              value={budget.payment_conditions}
              onSave={handleUpdateField('payment_conditions')}
            />
          </div>

          {/* Estado */}
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1">Estado</label>
            <select
              value={budget.status}
              onChange={async (e) => {
                const oldStatus = budget.status;
                await updateBudget(budget.id, { status: e.target.value });
                onRefresh(async () => { await updateBudget(budget.id, { status: oldStatus }); });
              }}
              className={`text-xs font-medium px-2.5 py-1 rounded-full border-none outline-none cursor-pointer ${
                { draft: 'bg-yellow-100 text-yellow-800', sent: 'bg-blue-100 text-blue-800', approved: 'bg-green-100 text-green-800', rejected: 'bg-red-100 text-red-800' }[budget.status] || 'bg-gray-100 text-gray-700'
              }`}
            >
              <option value="draft">Borrador</option>
              <option value="sent">Enviado</option>
              <option value="approved">Aprobado</option>
              <option value="rejected">Rechazado</option>
            </select>
          </div>

          {/* Vigencia */}
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1">Vigencia</label>
            <InlineEdit
              value={budget.validity_days}
              onSave={handleUpdateField('validity_days')}
              type="number"
              formatDisplay={(v) => `${v} días`}
            />
          </div>

          {/* Garantía */}
          <div>
            <label className="block text-xs text-gray-500 uppercase mb-1">Garantía</label>
            <InlineEdit
              value={budget.warranty_years}
              onSave={handleUpdateField('warranty_years')}
              type="number"
              formatDisplay={(v) => `${v} ${v === 1 ? 'año' : 'años'}`}
            />
          </div>
        </div>
      </div>

      {/* Introductory text */}
      <div className="bg-white rounded-lg shadow-sm border p-4 mb-4">
        <label className="block text-xs text-gray-500 uppercase mb-1">Texto Introductorio</label>
        <InlineEdit
          value={budget.introductory_text || ''}
          onSave={handleUpdateField('introductory_text')}
          className="text-sm"
        />
      </div>

      {/* Totals bar */}
      <div className="bg-gray-900 text-white rounded-lg p-3 sm:p-4 mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs text-gray-400 uppercase">Subtotal</div>
          <CurrencyDisplay amount={totals.subtotal} className="text-xl font-bold" />
        </div>
        <div>
          <div className="text-xs text-gray-400 uppercase">IVA (16%)</div>
          <CurrencyDisplay amount={totals.iva} className="text-xl font-bold" />
        </div>
        <div>
          <div className="text-xs text-gray-400 uppercase">Total</div>
          <CurrencyDisplay amount={totals.total} className="text-2xl font-bold text-[#F7941D]" />
        </div>
      </div>

      {/* Cost breakdown */}
      <div className="bg-white rounded-lg shadow-sm border p-3 sm:p-4 mb-6">
        <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Desglose de Costos</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-sm">
          <div>
            <div className="text-xs text-gray-400">Materiales</div>
            <CurrencyDisplay amount={costBreakdown.materials} className="font-semibold" />
          </div>
          <div>
            <div className="text-xs text-gray-400">Mano de Obra</div>
            <CurrencyDisplay amount={costBreakdown.labor} className="font-semibold" />
          </div>
          <div>
            <div className="text-xs text-gray-400">Maquinaria</div>
            <CurrencyDisplay amount={costBreakdown.machinery} className="font-semibold" />
          </div>
          <div>
            <div className="text-xs text-gray-400">Costo Directo</div>
            <CurrencyDisplay amount={costBreakdown.directCost} className="font-semibold" />
          </div>
          <div>
            <div className="text-xs text-gray-400">INDUTIFIN Real</div>
            <span className="font-semibold font-mono">{realIndutifin.toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* Sections */}
      {budget.sections?.map((section, index) => (
        <BudgetSection
          key={section.id}
          section={section}
          index={index}
          totalSections={budget.sections.length}
          crewGroups={crewGroups}
          machineryTypes={machineryTypes}
          onMutate={onRefresh}
          onMoveSection={handleMoveSection}
        />
      ))}

      {/* Add Section button */}
      <div className="mt-4">
        <button
          onClick={handleAddSection}
          className="bg-[#F7941D] hover:bg-[#e0851a] text-white rounded px-4 py-2 text-sm font-medium transition-colors"
        >
          + Agregar Sección
        </button>
      </div>
    </div>
  );
}
