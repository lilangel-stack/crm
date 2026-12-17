import { cn } from '../../utils/cn';

export interface LoadingStateProps {
  message?: string;
  compact?: boolean;
  className?: string;
}

export function LoadingState({
  message = 'Cargando información...',
  compact = false,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'py-8' : 'py-16',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-3 border-white/10 border-t-white"
      />
      <p className="mt-3 text-sm font-medium text-zinc-400">{message}</p>
    </div>
  );
}

export interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export function TableSkeleton({ rows = 5, columns = 4 }: TableSkeletonProps) {
  return (
    <div role="status" aria-label="Cargando tabla" className="divide-y divide-white/[0.06]">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid gap-4 px-6 py-4"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((__, colIndex) => (
            <div key={colIndex} className="h-4 animate-pulse rounded bg-white/[0.07]" />
          ))}
        </div>
      ))}
    </div>
  );
}
