import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { ToastProvider } from './components/shared/Toast';
import DashboardPage from './pages/DashboardPage';
import BudgetEditorPage from './pages/BudgetEditorPage';
import BudgetPreviewPage from './pages/BudgetPreviewPage';
import CrewConfigPage from './pages/CrewConfigPage';
import CatalogPage from './pages/CatalogPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/budget/:id" element={<BudgetEditorPage />} />
            <Route path="/budget/:id/preview" element={<BudgetPreviewPage />} />
            <Route path="/config/crews" element={<CrewConfigPage />} />
            <Route path="/catalog" element={<CatalogPage />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
