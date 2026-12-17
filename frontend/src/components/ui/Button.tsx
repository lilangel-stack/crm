import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-white text-zinc-950 shadow-xs hover:bg-zinc-200 focus-visible:ring-white/40 disabled:bg-zinc-700 disabled:text-zinc-400',
  secondary:
    'bg-zinc-800 text-zinc-100 border border-white/10 hover:bg-zinc-700 focus-visible:ring-zinc-500 disabled:bg-zinc-900 disabled:text-zinc-500',
  outline:
    'border border-white/10 bg-white/[0.03] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:ring-white/30 disabled:bg-white/[0.01] disabled:text-zinc-600',
  ghost:
    'bg-transparent text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100 focus-visible:ring-white/25 disabled:text-zinc-600',
  danger:
    'bg-rose-600/90 text-white hover:bg-rose-500 focus-visible:ring-rose-500/50 disabled:bg-rose-950 disabled:text-rose-400',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  className,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center rounded-lg font-medium transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080a] focus-visible:outline-none disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}
