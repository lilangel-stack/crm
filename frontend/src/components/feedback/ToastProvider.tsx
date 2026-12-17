import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { AlertTriangleIcon, CheckCircleIcon, CloseIcon, InfoIcon } from '../ui/Icons';
import { ToastContext, type ToastInput, type ToastItem, type ToastVariant } from './toast.context';

const variantStyles: Record<ToastVariant, { container: string; icon: string }> = {
  info: {
    container: 'border-white/15 bg-[#151518] text-zinc-100',
    icon: 'text-zinc-200',
  },
  success: {
    container: 'border-emerald-500/30 bg-[#151518] text-zinc-100',
    icon: 'text-emerald-400',
  },
  warning: {
    container: 'border-amber-500/30 bg-[#151518] text-zinc-100',
    icon: 'text-amber-400',
  },
  error: {
    container: 'border-rose-500/30 bg-[#151518] text-zinc-100',
    icon: 'text-rose-400',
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
              'pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-2xl backdrop-blur-md',
              variantStyles[toast.variant].container,
            )}
          >
            <ToastIcon variant={toast.variant} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">{toast.title}</p>
              {toast.description && (
                <p className="mt-1 text-xs text-zinc-400">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Cerrar notificación"
              className="cursor-pointer rounded-md p-1 text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
