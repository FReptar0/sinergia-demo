import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/', label: 'Presupuestos' },
  { to: '/config/crews', label: 'Cuadrillas' },
  { to: '/catalog', label: 'Catálogo' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-gray-900 text-white">
      <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-sinergia rounded-sm flex items-center justify-center font-bold text-sm">S</div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">Cotizador Sinergia</h1>
            <p className="text-xs text-gray-400">Ingeniería Total</p>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-4 text-sm">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`hover:text-white transition-colors ${
                isActive(link.to)
                  ? 'text-white font-semibold border-b-2 border-sinergia pb-0.5'
                  : 'text-gray-300'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Hamburger button */}
        <button
          className="sm:hidden p-1.5 rounded hover:bg-gray-700 transition-colors"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Menú"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="sm:hidden border-t border-gray-700 animate-slide-down">
          <div className="max-w-screen-2xl mx-auto px-4 py-2 flex flex-col">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={`py-2.5 px-2 rounded text-sm transition-colors ${
                  isActive(link.to)
                    ? 'text-white font-semibold bg-gray-800 border-l-2 border-sinergia pl-3'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
