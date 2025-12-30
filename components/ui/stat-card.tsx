'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

// =============================================================================
// STAT CARD
// =============================================================================

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    label?: string;
    direction?: 'up' | 'down' | 'neutral';
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function StatCard({
  title,
  value,
  description,
  icon,
  trend,
  variant = 'default',
  size = 'default',
  className,
}: StatCardProps) {
  const variantStyles = {
    default: 'bg-card border',
    primary: 'bg-primary/5 border-primary/20',
    success: 'bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800',
    warning: 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800',
    danger: 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800',
  };

  const sizeStyles = {
    sm: { card: 'p-4', title: 'text-xs', value: 'text-xl', desc: 'text-xs' },
    default: { card: 'p-5', title: 'text-sm', value: 'text-2xl', desc: 'text-xs' },
    lg: { card: 'p-6', title: 'text-sm', value: 'text-3xl', desc: 'text-sm' },
  };

  const trendDirection = trend?.direction || (trend?.value && trend.value > 0 ? 'up' : trend?.value && trend.value < 0 ? 'down' : 'neutral');

  const trendStyles = {
    up: 'text-green-600 bg-green-100 dark:bg-green-900/30',
    down: 'text-red-600 bg-red-100 dark:bg-red-900/30',
    neutral: 'text-muted-foreground bg-muted',
  };

  const TrendIcon = trendDirection === 'up' ? TrendingUp : trendDirection === 'down' ? TrendingDown : Minus;

  return (
    <div
      className={cn(
        'rounded-xl border transition-all',
        variantStyles[variant],
        sizeStyles[size].card,
        className
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1 flex-1">
          <p className={cn('font-medium text-muted-foreground', sizeStyles[size].title)}>
            {title}
          </p>
          <p className={cn('font-bold tracking-tight', sizeStyles[size].value)}>
            {value}
          </p>
          {description && (
            <p className={cn('text-muted-foreground', sizeStyles[size].desc)}>
              {description}
            </p>
          )}
        </div>

        {icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted/50">
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-3 flex items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium',
              trendStyles[trendDirection]
            )}
          >
            <TrendIcon className="h-3 w-3" />
            {Math.abs(trend.value)}%
          </span>
          {trend.label && (
            <span className="text-xs text-muted-foreground">{trend.label}</span>
          )}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// STAT GROUP
// =============================================================================

interface StatGroupProps {
  children: React.ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}

export function StatGroup({ children, columns = 4, className }: StatGroupProps) {
  const gridCols = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
    4: 'sm:grid-cols-2 lg:grid-cols-4',
  };

  return (
    <div className={cn('grid gap-4', gridCols[columns], className)}>
      {children}
    </div>
  );
}

// =============================================================================
// MINI STAT
// =============================================================================

interface MiniStatProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  className?: string;
}

export function MiniStat({ label, value, icon, className }: MiniStatProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      {icon && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
          {icon}
        </div>
      )}
      <div>
        <p className="text-sm font-semibold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

// =============================================================================
// PROGRESS STAT
// =============================================================================

interface ProgressStatProps {
  label: string;
  value: number;
  max: number;
  unit?: string;
  showPercentage?: boolean;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'default';
  className?: string;
}

export function ProgressStat({
  label,
  value,
  max,
  unit,
  showPercentage = false,
  variant = 'default',
  size = 'default',
  className,
}: ProgressStatProps) {
  const percentage = Math.min(100, Math.round((value / max) * 100));

  const barColors = {
    default: 'bg-foreground',
    primary: 'bg-primary',
    success: 'bg-green-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
  };

  const sizeStyles = {
    sm: { bar: 'h-1.5', text: 'text-xs' },
    default: { bar: 'h-2', text: 'text-sm' },
  };

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between">
        <span className={cn('font-medium', sizeStyles[size].text)}>{label}</span>
        <span className={cn('text-muted-foreground', sizeStyles[size].text)}>
          {showPercentage ? `${percentage}%` : `${value}${unit ? ` ${unit}` : ''} / ${max}${unit ? ` ${unit}` : ''}`}
        </span>
      </div>
      <div className={cn('w-full rounded-full bg-muted', sizeStyles[size].bar)}>
        <div
          className={cn('rounded-full transition-all duration-300', barColors[variant], sizeStyles[size].bar)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
