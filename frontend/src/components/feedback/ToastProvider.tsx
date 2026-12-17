import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { AlertTriangleIcon, CheckCircleIcon, CloseIcon, InfoIcon } from '../ui/Icons';
import { ToastContext, type ToastInput, type ToastItem, type ToastVariant } from './toast.context';

const variantStyles: Record<ToastVariant, { container: string; icon: string }> = {
  info: {
    container: 'border-blue-200 bg-white text-slate-900',
    icon: 'text-blue-600',
  },
  success: {
    container: 'border-emerald-200 bg-white text-slate-900',
    icon: 'text-emerald-600',
  },
  warning: {
    container: 'border-amber-200 bg-white text-slate-900',
    icon: 'text-amber-600',
  },
  error: {
    container: 'border-red-200 bg-white text-slate-900',
    icon: 'text-red-600',
  },
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  const className = cn('mt-0.5 h-5 w-5 shrink-0', variantStyles[variant].icon);
  switch (variant) {
    case 'success':
      return <CheckCircleIcon className={className} />;
    case 'warning':
    case 'error':
      return <AlertTriangleIcon className={className} />;
    default:
      return <InfoIcon className={className} />;
  }
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    ({ title, description, variant = 'info', durationMs = 4500 }: ToastInput) => {
      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

      setToasts((prev) => [...prev.slice(-4), { id, title, description, variant }]);

      if (durationMs > 0) {
        window.setTimeout(() => {
          dismiss(id);
        }, durationMs);
      }
    },
    [dismiss],
  );

  const value = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-label="Notificaciones"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg',
              variantStyles[toast.variant].container,
            )}
          >
            <ToastIcon variant={toast.variant} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              {toast.description && (
                <p className="mt-1 text-xs text-slate-600">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Cerrar notificación"
              className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
