import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchBudgets, createBudget, deleteBudget, duplicateBudget } from '../lib/api';
import BudgetList from '../components/budget/BudgetList';
import BudgetFormModal from '../components/budget/BudgetFormModal';

export default function DashboardPage() {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const navigate = useNavigate();

  const loadBudgets = async () => {
    try {
      const data = await fetchBudgets();
      setBudgets(data);
    } catch (err) {
      console.error('Error loading budgets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBudgets(); }, []);

  const handleCreate = async (data) => {
    const budget = await createBudget(data);
    navigate(`/budget/${budget.id}`);
  };

  const handleDelete = async (id) => {
    await deleteBudget(id);
    loadBudgets();
  };

  const handleDuplicate = async (id) => {
    const budget = await duplicateBudget(id);
    loadBudgets();
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Cargando presupuestos...
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Presupuestos</h2>
          <p className="text-sm text-gray-500 mt-1">{budgets.length} presupuesto{budgets.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-sinergia hover:bg-orange-600 text-white font-medium px-4 py-2 rounded transition-colors"
        >
          + Nuevo Presupuesto
        </button>
      </div>

      <BudgetList
        budgets={budgets}
        onDelete={handleDelete}
        onDuplicate={handleDuplicate}
      />

      <BudgetFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleCreate}
      />
    </div>
  );
}
