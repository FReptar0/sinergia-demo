import { useState } from 'react';
import { updateSection, deleteSection, createItem, updateItem } from '../../lib/api';
import BudgetItem from './BudgetItem';
import CurrencyDisplay from '../shared/CurrencyDisplay';
import InlineEdit from '../shared/InlineEdit';
import ConfirmDialog from '../shared/ConfirmDialog';

export default function BudgetSection({ section, index, totalSections, crewGroups, machineryTypes, onMutate, onMoveSection }) {
  const [isOpen, setIsOpen] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleRenameSection = async (val) => {
    const oldName = section.name;
    await updateSection(section.id, { name: val });
    onMutate(async () => { await updateSection(section.id, { name: oldName }); });
  };

  const handleDeleteSection = async () => {
    setConfirmOpen(false);
    await deleteSection(section.id);
    onMutate();
  };

  const handleAddItem = async () => {
    await createItem(section.id, {});
    onMutate();
  };

  const handleMoveItem = async (itemIndex, direction) => {
    const items = section.items;
    const a = items[itemIndex];
    const b = items[itemIndex + direction];
    await updateItem(a.id, { display_order: b.display_order });
    await updateItem(b.id, { display_order: a.display_order });
    onMutate();
  };

  return (
    <div className="mb-4 rounded-lg overflow-hidden border border-gray-200">
      {/* Header bar */}
      <div
        className="bg-gray-800 text-white px-3 sm:px-4 py-2 flex items-center justify-between cursor-pointer select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 min-w-0">
          <svg
            className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <div className="min-w-0" onClick={(e) => e.stopPropagation()}>
            <InlineEdit
              value={section.name}
              onSave={handleRenameSection}
              className="text-white font-semibold text-sm"
            />
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => onMoveSection(index, -1)}
              disabled={index === 0}
              className="text-white disabled:opacity-30 text-xs p-0.5"
              title="Mover arriba"
            >&#9650;</button>
            <button
              onClick={() => onMoveSection(index, 1)}
              disabled={index === totalSections - 1}
              className="text-white disabled:opacity-30 text-xs p-0.5"
              title="Mover abajo"
            >&#9660;</button>
          </div>
          <CurrencyDisplay amount={section.subtotal} className="text-[#F7941D] font-bold" />
          <span className="bg-gray-600 text-gray-200 text-xs px-2 py-0.5 rounded-full">
            {section.items?.length || 0} conceptos
          </span>
        </div>
      </div>

      {/* Body */}
      {isOpen && (
        <div className="bg-white">
          <div className="overflow-x-auto">
          <table className="min-w-[700px] w-full">
            <thead>
              <tr className="bg-gray-100 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <th className="py-2 px-3 text-center w-12">#</th>
                <th className="py-2 px-3 text-left">Descripción</th>
                <th className="py-2 px-3 text-center w-16">Und</th>
                <th className="py-2 px-3 text-right w-20">Cant</th>
                <th className="py-2 px-3 text-right w-32">P.V. Unit</th>
                <th className="py-2 px-3 text-right w-32">P.V. Total</th>
                <th className="py-2 px-2 w-16"></th>
              </tr>
            </thead>
            <tbody>
              {section.items?.map((item, idx) => (
                <BudgetItem
                  key={item.id}
                  item={item}
                  index={idx}
                  totalItems={section.items.length}
                  crewGroups={crewGroups}
                  machineryTypes={machineryTypes}
                  onMutate={onMutate}
                  onMoveItem={handleMoveItem}
                />
              ))}
            </tbody>
          </table>
          </div>

          {/* Footer */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-3 sm:px-4 py-2 border-t border-gray-100 bg-gray-50">
            <button
              onClick={handleAddItem}
              className="text-sm text-[#F7941D] hover:underline"
            >
              + Agregar Concepto
            </button>
            {(!section.items || section.items.length === 0) && (
              <button
                onClick={() => setConfirmOpen(true)}
                className="text-sm text-red-500 hover:underline"
              >
                Eliminar Sección
              </button>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Eliminar Sección"
        message={`¿Estás seguro de eliminar la sección "${section.name}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="danger"
        onConfirm={handleDeleteSection}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
