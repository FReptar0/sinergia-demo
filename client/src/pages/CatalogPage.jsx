import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchCatalogMaterials, createCatalogMaterial, updateCatalogMaterial } from '../lib/api';
import InlineEdit from '../components/shared/InlineEdit';
import { formatCurrency } from '../lib/formatters';

export default function CatalogPage() {
  const [materials, setMaterials] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newMaterial, setNewMaterial] = useState({ name: '', category: '', default_unit: '', default_unit_cost: 0, supplier: '' });
  const debounceRef = useRef(null);

  const loadData = useCallback(async (query) => {
    try {
      const data = await fetchCatalogMaterials(query || '', showInactive);
      setMaterials(data);
    } catch (err) {
      console.error('Error loading catalog:', err);
    } finally {
      setLoading(false);
    }
  }, [showInactive]);

  useEffect(() => { loadData(searchQuery); }, [loadData, searchQuery]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => loadData(val), 300);
  };

  const handleUpdateField = async (id, field, value) => {
    await updateCatalogMaterial(id, { [field]: value });
    await loadData(searchQuery);
  };

  const handleToggleActive = async (id, currentActive) => {
    await updateCatalogMaterial(id, { is_active: currentActive ? 0 : 1 });
    await loadData(searchQuery);
  };

  const handleCreateMaterial = async () => {
    if (!newMaterial.name.trim()) return;
    await createCatalogMaterial(newMaterial);
    setNewMaterial({ name: '', category: '', default_unit: '', default_unit_cost: 0, supplier: '' });
    setAdding(false);
    await loadData(searchQuery);
  };

  // Extract unique categories from loaded data
  const categories = [...new Set(materials.map((m) => m.category).filter(Boolean))].sort();

  // Filter by category client-side
  const filtered = categoryFilter
    ? materials.filter((m) => m.category === categoryFilter)
    : materials;

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Cargando catálogo de materiales...</div>;
  }

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-900">Catálogo de Materiales</h2>
        <button
          onClick={() => setAdding(true)}
          className="bg-[#F7941D] hover:bg-[#e0851a] text-white rounded px-4 py-2 text-sm font-medium transition-colors"
        >
          + Nuevo Material
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-4">
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Buscar materiales..."
          className="w-full sm:flex-1 sm:max-w-sm text-sm border border-gray-300 rounded px-3 py-2 outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="text-sm border border-gray-300 rounded px-3 py-2 outline-none focus:ring-1 focus:ring-blue-400"
        >
          <option value="">Todas las categorías</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="accent-amber-500"
          />
          Mostrar inactivos
        </label>
        <span className="text-sm text-gray-400">{filtered.length} materiales</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
        <table className="min-w-[700px] w-full">
          <thead>
            <tr className="bg-gray-100 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <th className="py-2 px-3 text-left">Nombre</th>
              <th className="py-2 px-3 text-left w-36">Categoría</th>
              <th className="py-2 px-3 text-center w-20">Unidad</th>
              <th className="py-2 px-3 text-right w-32">Costo Unit.</th>
              <th className="py-2 px-3 text-left w-36">Proveedor</th>
              <th className="py-2 px-3 text-center w-16">Activo</th>
            </tr>
          </thead>
          <tbody>
            {/* New material row */}
            {adding && (
              <tr className="border-b border-gray-200 bg-blue-50">
                <td className="py-2 px-3">
                  <input
                    type="text"
                    value={newMaterial.name}
                    onChange={(e) => setNewMaterial({ ...newMaterial, name: e.target.value })}
                    placeholder="Nombre del material"
                    className="w-full text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-blue-400"
                    autoFocus
                  />
                </td>
                <td className="py-2 px-3">
                  <input
                    type="text"
                    value={newMaterial.category}
                    onChange={(e) => setNewMaterial({ ...newMaterial, category: e.target.value })}
                    placeholder="Categoría"
                    className="w-full text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-blue-400"
                  />
                </td>
                <td className="py-2 px-3">
                  <input
                    type="text"
                    value={newMaterial.default_unit}
                    onChange={(e) => setNewMaterial({ ...newMaterial, default_unit: e.target.value })}
                    placeholder="Und"
                    className="w-full text-sm border border-gray-300 rounded px-2 py-1 text-center outline-none focus:ring-1 focus:ring-blue-400"
                  />
                </td>
                <td className="py-2 px-3">
                  <input
                    type="number"
                    value={newMaterial.default_unit_cost}
                    onChange={(e) => setNewMaterial({ ...newMaterial, default_unit_cost: Number(e.target.value) })}
                    className="w-full text-sm border border-gray-300 rounded px-2 py-1 text-right font-mono outline-none focus:ring-1 focus:ring-blue-400"
                  />
                </td>
                <td className="py-2 px-3">
                  <input
                    type="text"
                    value={newMaterial.supplier}
                    onChange={(e) => setNewMaterial({ ...newMaterial, supplier: e.target.value })}
                    placeholder="Proveedor"
                    className="w-full text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-blue-400"
                  />
                </td>
                <td className="py-2 px-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button onClick={handleCreateMaterial} className="text-green-600 hover:text-green-800 text-sm font-medium">Guardar</button>
                    <button onClick={() => setAdding(false)} className="text-gray-400 hover:text-gray-600 text-sm ml-2">Cancelar</button>
                  </div>
                </td>
              </tr>
            )}

            {filtered.map((mat) => (
              <tr
                key={mat.id}
                className={`border-b border-gray-100 ${!mat.is_active ? 'bg-gray-50 text-gray-400' : 'hover:bg-gray-50'}`}
              >
                <td className={`py-2 px-3 text-sm ${!mat.is_active ? 'line-through' : ''}`}>
                  <InlineEdit
                    value={mat.name}
                    onSave={(val) => handleUpdateField(mat.id, 'name', val)}
                  />
                </td>
                <td className="py-2 px-3 text-sm">
                  <InlineEdit
                    value={mat.category || ''}
                    onSave={(val) => handleUpdateField(mat.id, 'category', val)}
                  />
                </td>
                <td className="py-2 px-3 text-sm text-center">
                  <InlineEdit
                    value={mat.default_unit || ''}
                    onSave={(val) => handleUpdateField(mat.id, 'default_unit', val)}
                    className="text-center"
                  />
                </td>
                <td className="py-2 px-3 text-sm font-mono tabular-nums text-right">
                  <InlineEdit
                    value={mat.default_unit_cost || 0}
                    type="number"
                    formatDisplay={formatCurrency}
                    onSave={(val) => handleUpdateField(mat.id, 'default_unit_cost', val)}
                    className="text-right"
                  />
                </td>
                <td className="py-2 px-3 text-sm">
                  <InlineEdit
                    value={mat.supplier || ''}
                    onSave={(val) => handleUpdateField(mat.id, 'supplier', val)}
                  />
                </td>
                <td className="py-2 px-3 text-center">
                  <input
                    type="checkbox"
                    checked={!!mat.is_active}
                    onChange={() => handleToggleActive(mat.id, mat.is_active)}
                    className="cursor-pointer accent-green-500"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
