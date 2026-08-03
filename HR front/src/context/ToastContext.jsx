import React, { createContext, useState, useCallback } from 'react';

export const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    
    setToasts((prevToasts) => [
      ...prevToasts,
      { id, message, type, duration }
    ]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      {/* Global Toast Container */}
      <div 
        className="toast-container position-fixed bottom-0 end-0 p-3" 
        style={{ zIndex: 1100, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast show align-items-center text-white border-0 animated-fade-in`}
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            style={{
              backgroundColor: 
                toast.type === 'success' ? 'var(--success-color)' :
                toast.type === 'danger' || toast.type === 'error' ? 'var(--danger-color)' :
                toast.type === 'warning' ? 'var(--warning-color)' :
                'var(--info-color)',
              minWidth: '250px',
              borderRadius: 'var(--border-radius-md)',
              boxShadow: 'var(--shadow-lg)'
            }}
          >
            <div className="d-flex">
              <div className="toast-body py-3 px-3 flex-grow-1" style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                {toast.message}
              </div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                aria-label="Close"
                onClick={() => removeToast(toast.id)}
              />
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
export default ToastContext;
