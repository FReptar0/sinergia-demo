import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBudget } from '../hooks/useBudget';
import { fetchBudgetPdf } from '../lib/api';
import BudgetPreview from '../components/budget/BudgetPreview';

export default function BudgetPreviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { budget, loading, error } = useBudget(id);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await fetchBudgetPdf(id, budget?.folio);
    } catch (err) {
      console.error('PDF download error:', err);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Cargando vista previa...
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
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-4xl mx-auto py-4 px-4 flex items-center justify-between print:hidden">
        <button
          onClick={() => navigate(`/budget/${id}`)}
          className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
        >
          <span>&larr;</span> Volver al Editor
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="bg-sinergia hover:bg-orange-600 disabled:opacity-50 text-white font-medium px-4 py-2 rounded text-sm transition-colors"
          >
            {downloading ? 'Generando...' : 'Descargar PDF'}
          </button>
          <button
            onClick={() => window.print()}
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium px-4 py-2 rounded text-sm transition-colors"
          >
            Imprimir
          </button>
        </div>
      </div>

      <BudgetPreview budget={budget} />
    </div>
  );
}
