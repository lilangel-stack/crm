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
    <Card className={cn('p-5', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        {icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            {icon}
          </div>
        )}
      </div>

      {(trend || helperText) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span
              className={cn('font-semibold', trend.positive ? 'text-emerald-600' : 'text-red-600')}
            >
              {trend.value}
            </span>
          )}
          {helperText && <span className="truncate text-slate-500">{helperText}</span>}
        </div>
      )}
    </Card>
  );
}
