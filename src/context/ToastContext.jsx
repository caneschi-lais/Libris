import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const ToastContext = createContext(undefined);

const TOAST_STYLES = {
  success: { alert: 'alert-success text-white', Icon: CheckCircleIcon },
  error: { alert: 'alert-error text-white', Icon: ExclamationCircleIcon },
  warning: { alert: 'alert-warning text-warning-content', Icon: ExclamationTriangleIcon },
  info: { alert: 'alert-info text-info-content', Icon: InformationCircleIcon }
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {toasts.length > 0 && (
        <div className="toast toast-top toast-end z-[200] max-w-sm">
          {toasts.map(({ id, message, type }) => {
            const { alert, Icon } = TOAST_STYLES[type] || TOAST_STYLES.info;
            return (
              <div
                key={id}
                role="status"
                className={`alert ${alert} shadow-xl rounded-2xl py-3 px-4 text-xs font-semibold flex items-center gap-2.5 animate-fadeIn`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="flex-1 whitespace-pre-line">{message}</span>
                <button
                  type="button"
                  onClick={() => dismissToast(id)}
                  aria-label="Fechar notificação"
                  className="btn btn-ghost btn-xs btn-circle opacity-80 hover:opacity-100"
                >
                  <XMarkIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast deve ser utilizado dentro de um ToastProvider');
  }
  return context;
}
