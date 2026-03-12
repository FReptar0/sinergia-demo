import { createContext, useContext, useState, useCallback, useRef } from 'react';

const ToastContext = createContext(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const latestUndoRef = useRef(null);

  const showToast = useCallback((message, type = 'success', onUndo) => {
    const id = ++toastId;
    const timeout = onUndo ? 5000 : 2500;
    setToasts((prev) => [...prev, { id, message, type, onUndo }]);

    if (onUndo) {
      latestUndoRef.current = onUndo;
    }

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      // Clear latestUndoRef if it still points to this toast's undo
      if (onUndo && latestUndoRef.current === onUndo) {
        latestUndoRef.current = null;
      }
    }, timeout);
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => {
      const toast = prev.find((t) => t.id === id);
      if (toast?.onUndo && latestUndoRef.current === toast.onUndo) {
        latestUndoRef.current = null;
      }
      return prev.filter((t) => t.id !== id);
    });
  }, []);

  const handleUndo = useCallback((toast) => {
    if (toast.onUndo) {
      toast.onUndo();
      if (latestUndoRef.current === toast.onUndo) {
        latestUndoRef.current = null;
      }
    }
    setToasts((prev) => prev.filter((t) => t.id !== toast.id));
  }, []);

  const icons = {
    success: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    error: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    info: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };

  const colors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    info: 'bg-blue-600',
  };

  return (
    <ToastContext.Provider value={{ showToast, latestUndoRef }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col-reverse gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`${colors[t.type]} text-white text-sm px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2 animate-slide-in`}
          >
            {icons[t.type]}
            <span>{t.message}</span>
            {t.onUndo && (
              <button
                onClick={() => handleUndo(t)}
                className="ml-2 text-white font-semibold underline hover:no-underline text-xs"
              >
                Deshacer
              </button>
            )}
            <button
              onClick={() => dismiss(t.id)}
              className="ml-2 text-white/70 hover:text-white"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
