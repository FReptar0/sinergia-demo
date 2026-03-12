import { useState, useRef, useEffect, useCallback } from 'react';
import { updateMaterial, createMaterial, deleteMaterial, searchCatalog } from '../../lib/api';
import InlineEdit from '../shared/InlineEdit';
import ConfirmDialog from '../shared/ConfirmDialog';
import { formatCurrency } from '../../lib/formatters';

export default function MaterialsTable({ materials, itemId, onMutate }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  // Separate regular materials from supplies
  const regularMaterials = (materials || []).filter((m) => !m.is_supplies);
  const suppliesMaterials = (materials || []).filter((m) => m.is_supplies);

  // Debounced catalog search
  const handleSearchChange = useCallback((e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.length < 2) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchCatalog(query);
        setSearchResults(results);
        setShowDropdown(results.length > 0);
      } catch {
        setSearchResults([]);
        setShowDropdown(false);
      }
    }, 300);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUpdateField = async (materialId, field, value) => {
    const mat = materials.find(m => m.id === materialId);
    const oldValue = mat[field];
    await updateMaterial(materialId, { [field]: value });
    onMutate(async () => { await updateMaterial(materialId, { [field]: oldValue }); });
  };

  const confirmDelete = async () => {
    await deleteMaterial(pendingDeleteId);
    setPendingDeleteId(null);
    onMutate();
  };

  const handleAddMaterial = async () => {
    await createMaterial(itemId, { description: 'Nuevo material', quantity: 1, unit_cost: 0 });
    onMutate();
  };

  const handleCatalogSelect = async (result) => {
    await createMaterial(itemId, {
      description: result.name,
      quantity: 1,
      unit_cost: result.default_unit_cost || 0,
      catalog_material_id: result.id,
    });
    setSearchQuery('');
    setSearchResults([]);
    setShowDropdown(false);
    onMutate();
  };

  const renderRow = (mat, isSuppply) => (
    <tr
      key={mat.id}
      className={`border-b border-gray-100 ${isSuppply ? 'bg-amber-50/50 italic' : 'hover:bg-gray-50'}`}
    >
      {/* Descripción */}
      <td className="py-1.5 px-3 text-sm max-w-[300px]">
        <InlineEdit
          value={mat.description}
          type="text"
          onSave={(val) => handleUpdateField(mat.id, 'description', val)}
        />
      </td>
      {/* Cantidad */}
      <td className="py-1.5 px-3 text-sm font-mono tabular-nums text-right w-20">
        <InlineEdit
          value={mat.quantity}
          type="number"
          onSave={(val) => handleUpdateField(mat.id, 'quantity', val)}
          className="text-right"
        />
      </td>
      {/* Costo Unitario */}
      <td className="py-1.5 px-3 text-sm font-mono tabular-nums text-right w-28">
        <InlineEdit
          value={mat.unit_cost}
          type="number"
          formatDisplay={formatCurrency}
          onSave={(val) => handleUpdateField(mat.id, 'unit_cost', val)}
          className="text-right"
        />
      </td>
      {/* Total */}
      <td className="py-1.5 px-3 text-sm font-mono tabular-nums text-right w-28">
        {formatCurrency(mat.quantity * mat.unit_cost)}
      </td>
      {/* Insumo */}
      <td className="py-1.5 px-2 text-center w-14">
        <input
          type="checkbox"
          checked={!!mat.is_supplies}
          onChange={() => handleUpdateField(mat.id, 'is_supplies', mat.is_supplies ? 0 : 1)}
          className="accent-amber-500 cursor-pointer"
        />
      </td>
      {/* Actions */}
      <td className="py-1.5 px-2 text-center w-10">
        <button
          onClick={() => setPendingDeleteId(mat.id)}
          className="text-gray-400 hover:text-red-500 transition-colors text-xs leading-none"
          title="Eliminar material"
        >
          &times;
        </button>
      </td>
    </tr>
  );

  return (
    <div>
      <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Materiales</h4>

      <div className="overflow-x-auto">
      <table className="min-w-[550px] w-full border-collapse">
        <thead>
          <tr className="bg-gray-100 text-xs font-semibold text-gray-600 uppercase">
            <th className="py-1.5 px-3 text-left">Descripción</th>
            <th className="py-1.5 px-3 text-right w-20">Cant</th>
            <th className="py-1.5 px-3 text-right w-28">C.U.</th>
            <th className="py-1.5 px-3 text-right w-28">Total</th>
            <th className="py-1.5 px-2 w-14 text-center">Insumo</th>
            <th className="py-1.5 px-2 w-10"></th>
          </tr>
        </thead>
        <tbody>
          {regularMaterials.map((mat) => renderRow(mat, false))}

          {suppliesMaterials.length > 0 && (
            <>
              <tr>
                <td colSpan={6} className="py-0.5">
                  <hr className="border-dashed border-gray-300" />
                </td>
              </tr>
              {suppliesMaterials.map((mat) => renderRow(mat, true))}
            </>
          )}
        </tbody>
      </table>
      </div>

      {/* Footer: add material + catalog search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mt-2">
        <button
          onClick={handleAddMaterial}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          + Material
        </button>

        {/* Catalog search */}
        <div className="relative flex-1 max-w-xs" ref={searchRef}>
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Buscar en catálogo..."
            className="w-full text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400"
          />
          {showDropdown && (
            <ul className="absolute z-20 top-full left-0 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {searchResults.map((result) => (
                <li
                  key={result.id}
                  onClick={() => handleCatalogSelect(result)}
                  className="px-3 py-2 text-sm hover:bg-blue-50 cursor-pointer flex justify-between"
                >
                  <span className="truncate mr-2">{result.name}</span>
                  {result.default_unit_cost != null && (
                    <span className="font-mono tabular-nums text-gray-500 whitespace-nowrap">
                      {formatCurrency(result.default_unit_cost)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!pendingDeleteId}
        variant="danger"
        title="Eliminar Material"
        message={`¿Eliminar "${materials.find(m => m.id === pendingDeleteId)?.description}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
}
