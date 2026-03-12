import { useState } from 'react';
import { updateItem, deleteItem } from '../../lib/api';
import InlineEdit from '../shared/InlineEdit';
import CurrencyDisplay from '../shared/CurrencyDisplay';
import ConfirmDialog from '../shared/ConfirmDialog';
import MaterialsTable from './MaterialsTable';
import CostSummary from './CostSummary';
import { formatCurrency } from '../../lib/formatters';

export default function BudgetItem({ item, index, totalItems, crewGroups, machineryTypes, onMutate, onMoveItem }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const handleDelete = async () => {
    setConfirmDeleteOpen(false);
    await deleteItem(item.id);
    onMutate();
  };

  const handleUpdate = async (field, value) => {
    const oldValue = item[field];
    await updateItem(item.id, { [field]: value });
    onMutate(async () => { await updateItem(item.id, { [field]: oldValue }); });
  };

  const toggleExpand = () => setIsExpanded((prev) => !prev);

  const truncatedDesc =
    item.description && item.description.length > 80
      ? item.description.slice(0, 80) + '...'
      : item.description;

  return (
    <>
      {/* Collapsed row */}
      <tr
        onClick={toggleExpand}
        className={`cursor-pointer transition-colors ${
          item.excluded_from_output
            ? 'opacity-60 bg-red-50/50'
            : isExpanded ? 'bg-blue-50' : 'hover:bg-gray-50'
        }`}
      >
        {/* # */}
        <td className="py-2 px-3 text-sm text-center text-gray-500 w-12">
          {item.item_number}
        </td>

        {/* Descripción (truncated) */}
        <td className="py-2 px-3 text-sm max-w-[150px] sm:max-w-[250px] lg:max-w-[320px] overflow-hidden text-ellipsis whitespace-nowrap">
          {item.excluded_from_output ? (
            <span className="flex items-center gap-2">
              <span className="line-through text-gray-400">{truncatedDesc}</span>
              <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded flex-shrink-0">Excluido</span>
            </span>
          ) : (
            truncatedDesc
          )}
        </td>

        {/* Unidad */}
        <td className="py-2 px-3 text-sm text-center w-16">
          {item.unit}
        </td>

        {/* Cantidad (editable) */}
        <td className="py-2 px-3 text-sm font-mono tabular-nums text-right w-20" onClick={(e) => e.stopPropagation()}>
          <InlineEdit
            value={item.quantity}
            type="number"
            onSave={(val) => handleUpdate('quantity', val)}
            className="text-right"
          />
        </td>

        {/* P.V. Unitario */}
        <td className="py-2 px-3 text-right w-32">
          <CurrencyDisplay amount={item.calculated?.sale_unit_price} className="text-sm" />
        </td>

        {/* P.V. Total */}
        <td className="py-2 px-3 text-right w-36">
          <CurrencyDisplay amount={item.calculated?.sale_total_price} className="text-sm font-semibold" />
        </td>

        {/* Reorder + expand */}
        <td className="py-2 px-1 text-center w-16">
          <div className="flex items-center justify-center gap-0.5">
            <button
              onClick={(e) => { e.stopPropagation(); onMoveItem(index, -1); }}
              disabled={index === 0}
              className="text-gray-400 hover:text-gray-600 disabled:opacity-30 text-xs p-0.5"
              title="Mover arriba"
            >&#9650;</button>
            <button
              onClick={(e) => { e.stopPropagation(); onMoveItem(index, 1); }}
              disabled={index === totalItems - 1}
              className="text-gray-400 hover:text-gray-600 disabled:opacity-30 text-xs p-0.5"
              title="Mover abajo"
            >&#9660;</button>
            <span
              className={`inline-block text-gray-400 transition-transform duration-200 ml-1 ${isExpanded ? 'rotate-90' : ''}`}
            >
              &#9654;
            </span>
          </div>
        </td>
      </tr>

      {/* Expanded detail */}
      {isExpanded && (
        <tr>
          <td colSpan={7} className="p-0">
            <div className="bg-white border border-gray-200 rounded-lg p-4 m-2">

              {/* Config panel */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 mb-4">
                {/* Descripción completa */}
                <div className="col-span-2 md:col-span-3">
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Descripción completa</label>
                  <InlineEdit
                    value={item.description}
                    type="text"
                    onSave={(val) => handleUpdate('description', val)}
                    className="text-sm"
                  />
                </div>

                {/* Unidad */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Unidad</label>
                  <InlineEdit
                    value={item.unit}
                    type="text"
                    onSave={(val) => handleUpdate('unit', val)}
                    className="text-sm"
                  />
                </div>

                {/* Cantidad */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Cantidad</label>
                  <InlineEdit
                    value={item.quantity}
                    type="number"
                    onSave={(val) => handleUpdate('quantity', val)}
                    className="text-sm font-mono"
                  />
                </div>

                {/* Cuadrilla */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Cuadrilla</label>
                  <select
                    value={item.crew_group_id || ''}
                    onChange={(e) => handleUpdate('crew_group_id', e.target.value || null)}
                    className="text-sm border border-gray-300 rounded px-2 py-1 w-full outline-none focus:ring-1 focus:ring-blue-400"
                  >
                    <option value="">Ninguna</option>
                    {(crewGroups || []).map((cg) => (
                      <option key={cg.id} value={cg.id}>
                        {cg.code} - {cg.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Horas M.O. */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Horas M.O.</label>
                  <InlineEdit
                    value={item.labor_hours_per_unit}
                    type="number"
                    onSave={(val) => handleUpdate('labor_hours_per_unit', val)}
                    className="text-sm font-mono"
                  />
                </div>

                {/* Maquinaria */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Maquinaria</label>
                  <select
                    value={item.machinery_type_id || ''}
                    onChange={(e) => handleUpdate('machinery_type_id', e.target.value || null)}
                    className="text-sm border border-gray-300 rounded px-2 py-1 w-full outline-none focus:ring-1 focus:ring-blue-400"
                  >
                    <option value="">Ninguna</option>
                    {(machineryTypes || []).map((mt) => (
                      <option key={mt.id} value={mt.id}>
                        {mt.code} - {mt.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Horas Maq. */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Horas Maq.</label>
                  <InlineEdit
                    value={item.machinery_hours_per_unit}
                    type="number"
                    onSave={(val) => handleUpdate('machinery_hours_per_unit', val)}
                    className="text-sm font-mono"
                  />
                </div>

                {/* INDUTIFIN % */}
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">INDUTIFIN %</label>
                  <InlineEdit
                    value={item.indutifin_override ?? item.calculated?.indutifin_pct}
                    type="number"
                    onSave={(val) => handleUpdate('indutifin_override', val)}
                    className="text-sm font-mono"
                  />
                </div>
              </div>

              {/* Materials table */}
              <div className="mb-4">
                <MaterialsTable
                  materials={item.materials}
                  itemId={item.id}
                  onMutate={onMutate}
                />
              </div>

              {/* Cost summary */}
              <CostSummary
                calculated={item.calculated}
                quantity={item.quantity}
                laborHours={item.labor_hours_per_unit}
                crewGroup={item.crew_group}
                machineryHours={item.machinery_hours_per_unit}
                machineryType={item.machinery_type}
              />

              {/* Exclude from output */}
              <div className="border-t border-gray-200 mt-4 pt-3 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!item.excluded_from_output}
                    onChange={() => handleUpdate('excluded_from_output', item.excluded_from_output ? 0 : 1)}
                    className="accent-red-500"
                  />
                  <span className="text-sm text-gray-600">Excluir del presupuesto</span>
                  <span className="text-xs text-gray-400 hidden sm:inline">(no aparece en vista previa ni PDF)</span>
                </label>
              </div>

              {/* Delete item */}
              <div className="border-t border-gray-200 mt-4 pt-3 flex justify-end">
                <button
                  onClick={() => setConfirmDeleteOpen(true)}
                  className="text-sm text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-1.5 rounded transition-colors"
                >
                  Eliminar Concepto
                </button>
              </div>
              <ConfirmDialog
                isOpen={confirmDeleteOpen}
                title="Eliminar Concepto"
                message={`Se eliminará el concepto #${item.item_number} y todos sus materiales. Esta acción no se puede deshacer.`}
                confirmLabel="Eliminar"
                variant="danger"
                onConfirm={handleDelete}
                onCancel={() => setConfirmDeleteOpen(false)}
              />
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
