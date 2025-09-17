import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success', duration = 2500) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), duration);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          className={`fixed top-8 left-1/2 -translate-x-1/2 z-[9999] px-8 py-4 rounded-2xl font-semibold flex items-center gap-3 animate-fade-in
            bg-white/60 dark:bg-gray-900/60 text-gray-900 dark:text-white
            border border-white/40 dark:border-gray-700/60 shadow-2xl backdrop-blur-[12px] saturate-150
            ${toast.type === 'success' ? 'border-green-300/70' : 'border-red-300/70'}
          `}
          style={{ boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.22)' }}
        >
          {toast.type === 'success' ? (
            <svg className="w-7 h-7 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" className="text-green-300/80" fill="currentColor" opacity="0.2"/><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" /></svg>
          ) : (
            <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" className="text-red-300/80" fill="currentColor" opacity="0.2"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 9l-6 6m0-6l6 6" /></svg>
          )}
          <span className="text-lg tracking-wide drop-shadow-sm">{toast.message}</span>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
