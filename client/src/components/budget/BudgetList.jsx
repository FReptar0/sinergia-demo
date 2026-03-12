import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CurrencyDisplay from '../shared/CurrencyDisplay';
import ConfirmDialog from '../shared/ConfirmDialog';
import { formatDate } from '../../lib/formatters';

const STATUS_LABELS = {
  draft: 'Borrador',
  sent: 'Enviado',
  approved: 'Aprobado',
  rejected: 'Rechazado',
};

const STATUS_COLORS = {
  draft: 'bg-yellow-100 text-yellow-800',
  sent: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

export default function BudgetList({ budgets, onDelete, onDuplicate }) {
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState(null);

  if (!budgets || budgets.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8 text-center text-gray-500">
        No hay presupuestos. Crea uno nuevo para comenzar.
      </div>
    );
  }

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      onDelete(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block bg-white rounded-lg shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-100 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <th className="text-left px-4 py-3">Folio</th>
              <th className="text-left px-4 py-3">Cliente</th>
              <th className="text-left px-4 py-3">Obra</th>
              <th className="text-left px-4 py-3">Fecha</th>
              <th className="text-right px-4 py-3">Total</th>
              <th className="text-center px-4 py-3">Estado</th>
              <th className="text-right px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {budgets.map((b) => (
              <tr
                key={b.id}
                className="hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => navigate(`/budget/${b.id}`)}
              >
                <td className="px-4 py-3 font-mono font-semibold text-sm">{b.folio}</td>
                <td className="px-4 py-3 text-sm">{b.client_name}</td>
                <td className="px-4 py-3 text-sm truncate max-w-xs">{b.project_description}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{formatDate(b.date)}</td>
                <td className="px-4 py-3 text-right">
                  <CurrencyDisplay amount={b.totals?.total} className="font-semibold text-sm" />
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full ${STATUS_COLORS[b.status] || ''}`}>
                    {STATUS_LABELS[b.status] || b.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => navigate(`/budget/${b.id}/preview`)}
                      className="text-xs text-gray-600 hover:text-gray-900 hover:underline"
                    >
                      Vista Previa
                    </button>
                    <button
                      onClick={() => onDuplicate(b.id)}
                      className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      Duplicar
                    </button>
                    <button
                      onClick={() => setDeleteTarget(b)}
                      className="text-xs text-red-500 hover:text-red-700 hover:underline"
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {budgets.map((b) => (
          <div
            key={b.id}
            className="bg-white rounded-lg border border-gray-200 p-4 cursor-pointer active:bg-gray-50 transition-colors"
            onClick={() => navigate(`/budget/${b.id}`)}
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <span className="font-mono font-semibold text-sm">{b.folio}</span>
                <span className={`ml-2 inline-block text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[b.status] || ''}`}>
                  {STATUS_LABELS[b.status] || b.status}
                </span>
              </div>
              <CurrencyDisplay amount={b.totals?.total} className="font-semibold text-sm" />
            </div>
            <p className="text-sm text-gray-800 font-medium">{b.client_name}</p>
            <p className="text-xs text-gray-500 truncate mt-0.5">{b.project_description}</p>
            <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
              <span className="text-xs text-gray-400">{formatDate(b.date)}</span>
              <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => navigate(`/budget/${b.id}/preview`)}
                  className="text-xs text-gray-600 hover:text-gray-900"
                >
                  Vista Previa
                </button>
                <button
                  onClick={() => onDuplicate(b.id)}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  Duplicar
                </button>
                <button
                  onClick={() => setDeleteTarget(b)}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Eliminar Presupuesto"
        message={`¿Estás seguro de eliminar el presupuesto ${deleteTarget?.folio ? `"${deleteTarget.folio}"` : ''}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
