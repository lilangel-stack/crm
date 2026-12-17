import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Card } from './Card';

export interface StatCardProps {
  label: string;
  value: string | number;
  helperText?: string;
  trend?: {
    value: string;
    positive?: boolean;
  };
  icon?: ReactNode;
  className?: string;
}

export function StatCard({ label, value, helperText, trend, icon, className }: StatCardProps) {
  return (
    <Card className={cn('p-5 transition-colors hover:border-white/[0.14]', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-zinc-400">{label}</p>
          <p className="mt-2.5 text-2xl font-semibold tracking-tight text-white tabular-nums">
            {value}
          </p>
        </div>
        {icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-zinc-300">
            {icon}
          </div>
        )}
      </div>

      {(trend || helperText) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span
              className={cn(
                'inline-flex items-center rounded-full px-2 py-0.5 font-medium',
                trend.positive
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-rose-500/15 text-rose-400',
              )}
            >
              {trend.value}
            </span>
          )}
          {helperText && <span className="truncate text-zinc-500">{helperText}</span>}
        </div>
      )}
    </Card>
  );
}
