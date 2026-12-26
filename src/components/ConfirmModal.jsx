import React from 'react';
import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';

/**
 * Modal reutilizável de confirmação para ações destrutivas ou importantes.
 */
export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'error',
  onConfirm,
  onCancel
}) {
  if (!isOpen) return null;

  const confirmBtnClass =
    variant === 'error'
      ? 'btn-error text-white'
      : variant === 'warning'
        ? 'btn-warning text-warning-content'
        : 'btn-primary text-white';

  return (
    <div className="modal modal-open z-[150] animate-fadeIn">
      <div className="modal-box bg-base-200 border border-base-300 rounded-3xl shadow-2xl max-w-md p-6 relative">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Fechar"
          className="btn btn-sm btn-circle btn-ghost absolute right-4 top-4 text-base-content/50 hover:text-base-content"
        >
          <XMarkIcon className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div
            className={`p-2.5 rounded-2xl shrink-0 ${
              variant === 'error'
                ? 'bg-error/15 text-error'
                : variant === 'warning'
                  ? 'bg-warning/15 text-warning'
                  : 'bg-primary/15 text-primary'
            }`}
          >
            <ExclamationTriangleIcon className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-base text-base-content">{title}</h3>
            <p className="text-xs text-base-content/70 leading-relaxed whitespace-pre-line">
              {message}
            </p>
          </div>
        </div>

        <div className="modal-action mt-6">
          <button type="button" onClick={onCancel} className="btn btn-ghost btn-sm rounded-xl">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`btn btn-sm rounded-xl font-bold ${confirmBtnClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
      <div className="modal-backdrop bg-black/50" onClick={onCancel}></div>
    </div>
  );
}
