import { useState, useEffect } from 'react';

const INPUT_CLASS = 'w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-[#F7941D]/50 focus:border-[#F7941D] outline-none';

function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

const INITIAL_STATE = {
  folio: '',
  date: todayISO(),
  client_name: '',
  project_description: '',
  delivery_time: '',
  payment_conditions: '',
};

export default function BudgetFormModal({ isOpen, onClose, onSave, budget }) {
  const [form, setForm] = useState(INITIAL_STATE);

  useEffect(() => {
    if (isOpen) {
      if (budget) {
        setForm({
          folio: budget.folio || '',
          date: budget.date || todayISO(),
          client_name: budget.client_name || '',
          project_description: budget.project_description || '',
          delivery_time: budget.delivery_time || '',
          payment_conditions: budget.payment_conditions || '',
        });
      } else {
        setForm({ ...INITIAL_STATE, date: todayISO() });
      }
    }
  }, [isOpen, budget]);

  if (!isOpen) return null;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave(form);
    onClose();
  };

  const isEdit = !!budget;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg mx-4">
        <h2 className="text-lg font-bold text-gray-900 mb-4">
          {isEdit ? 'Editar Presupuesto' : 'Nuevo Presupuesto'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Folio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Folio</label>
            <input
              type="text"
              value={form.folio}
              onChange={handleChange('folio')}
              className={INPUT_CLASS}
              placeholder="Ej: 25570"
            />
          </div>

          {/* Fecha */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
            <input
              type="date"
              value={form.date}
              onChange={handleChange('date')}
              className={INPUT_CLASS}
            />
          </div>

          {/* Cliente */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
            <input
              type="text"
              value={form.client_name}
              onChange={handleChange('client_name')}
              className={INPUT_CLASS}
              placeholder="Nombre del cliente"
            />
          </div>

          {/* Descripción de Obra */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción de Obra</label>
            <textarea
              rows={3}
              value={form.project_description}
              onChange={handleChange('project_description')}
              className={INPUT_CLASS}
              placeholder="Descripción del proyecto"
            />
          </div>

          {/* Tiempo de Entrega */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tiempo de Entrega</label>
            <input
              type="text"
              value={form.delivery_time}
              onChange={handleChange('delivery_time')}
              className={INPUT_CLASS}
              placeholder="Ej: 15 DÍAS HÁBILES"
            />
          </div>

          {/* Condiciones de Pago */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Condiciones de Pago</label>
            <input
              type="text"
              value={form.payment_conditions}
              onChange={handleChange('payment_conditions')}
              className={INPUT_CLASS}
              placeholder="Ej: 100% CONTRA ENTREGA"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm bg-[#F7941D] hover:bg-[#e0851a] text-white rounded font-medium transition-colors"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
