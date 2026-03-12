import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBudget } from '../hooks/useBudget';
import { useToast } from '../components/shared/Toast';
import BudgetEditor from '../components/budget/BudgetEditor';

export default function BudgetEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast, latestUndoRef } = useToast();
  const { budget, crewGroups, machineryTypes, loading, error, refresh } = useBudget(id);

  const handleRefresh = async (undoFn) => {
    await refresh();
    if (undoFn) {
      const wrappedUndo = async () => {
        await undoFn();
        await refresh();
        showToast('Deshecho', 'info');
      };
      showToast('Guardado', 'success', wrappedUndo);
    } else {
      showToast('Guardado');
    }
  };

  // Ctrl+Z / Cmd+Z keyboard shortcut for undo
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        if (latestUndoRef.current) {
          e.preventDefault();
          latestUndoRef.current();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [latestUndoRef]);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Cargando presupuesto...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-500">
        Error: {error}
      </div>
    );
  }

  if (!budget) return null;

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate('/')}
          className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
        >
          <span>&larr;</span> Presupuestos
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/budget/${id}/preview`)}
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded text-sm font-medium transition-colors"
          >
            Vista Previa
          </button>
        </div>
      </div>

      <BudgetEditor
        budget={budget}
        crewGroups={crewGroups}
        machineryTypes={machineryTypes}
        onRefresh={handleRefresh}
      />
    </div>
  );
}
