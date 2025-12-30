'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, DollarSign, Info } from 'lucide-react';
import { formatCurrency } from '@/lib/utils/format';

// =============================================================================
// TYPES
// =============================================================================

interface CostRange {
  low: number;
  mid: number;
  high: number;
}

// =============================================================================
// COST RANGE DISPLAY
// =============================================================================

interface CostRangeDisplayProps {
  range: CostRange;
  label?: string;
  size?: 'sm' | 'default' | 'lg';
  showMid?: boolean;
  variant?: 'default' | 'compact' | 'expanded';
  className?: string;
}

export function CostRangeDisplay({
  range,
  label,
  size = 'default',
  showMid = true,
  variant = 'default',
  className,
}: CostRangeDisplayProps) {
  const sizeStyles = {
    sm: { label: 'text-xs', low: 'text-lg', mid: 'text-2xl', high: 'text-lg', range: 'text-xs' },
    default: { label: 'text-sm', low: 'text-xl', mid: 'text-3xl', high: 'text-xl', range: 'text-sm' },
    lg: { label: 'text-base', low: 'text-2xl', mid: 'text-4xl', high: 'text-2xl', range: 'text-base' },
  };

  if (variant === 'compact') {
    return (
      <div className={cn('space-y-1', className)}>
        {label && <p className={cn('text-muted-foreground', sizeStyles[size].label)}>{label}</p>}
        <p className={cn('font-semibold', sizeStyles[size].range)}>
          {formatCurrency(range.low)} – {formatCurrency(range.high)}
        </p>
      </div>
    );
  }

  if (variant === 'expanded') {
    return (
      <div className={cn('space-y-3', className)}>
        {label && <p className={cn('font-medium', sizeStyles[size].label)}>{label}</p>}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
            <p className="text-xs font-medium text-green-600 dark:text-green-400 mb-1">Low</p>
            <p className={cn('font-bold text-green-700 dark:text-green-300', sizeStyles[size].low)}>
              {formatCurrency(range.low)}
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-primary/5 border border-primary/20">
            <p className="text-xs font-medium text-primary mb-1">Average</p>
            <p className={cn('font-bold text-primary', sizeStyles[size].mid)}>
              {formatCurrency(range.mid)}
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400 mb-1">High</p>
            <p className={cn('font-bold text-amber-700 dark:text-amber-300', sizeStyles[size].high)}>
              {formatCurrency(range.high)}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div className={cn('space-y-1', className)}>
      {label && <p className={cn('text-muted-foreground', sizeStyles[size].label)}>{label}</p>}
      <div className="flex items-baseline gap-2">
        {showMid && (
          <span className={cn('font-bold', sizeStyles[size].mid)}>
            {formatCurrency(range.mid)}
          </span>
        )}
        <span className={cn('text-muted-foreground', sizeStyles[size].range)}>
          ({formatCurrency(range.low)} – {formatCurrency(range.high)})
        </span>
      </div>
    </div>
  );
}

// =============================================================================
// COST BREAKDOWN BAR
// =============================================================================

interface CostBreakdownBarProps {
  segments: Array<{
    label: string;
    value: number;
    color: string;
  }>;
  total: number;
  showLegend?: boolean;
  className?: string;
}

export function CostBreakdownBar({
  segments,
  total,
  showLegend = true,
  className,
}: CostBreakdownBarProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <div className="h-3 w-full rounded-full bg-muted overflow-hidden flex">
        {segments.map((segment, index) => {
          const width = (segment.value / total) * 100;
          return (
            <div
              key={index}
              className="h-full transition-all duration-300"
              style={{
                width: `${width}%`,
                backgroundColor: segment.color,
              }}
            />
          );
        })}
      </div>

      {showLegend && (
        <div className="flex flex-wrap gap-4">
          {segments.map((segment, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: segment.color }}
              />
              <span className="text-sm">
                {segment.label}:{' '}
                <span className="font-medium">{formatCurrency(segment.value)}</span>
                <span className="text-muted-foreground ml-1">
                  ({Math.round((segment.value / total) * 100)}%)
                </span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// COST LINE ITEM
// =============================================================================

interface CostLineItemProps {
  name: string;
  description?: string;
  amount: number | CostRange;
  quantity?: { value: number; unit: string };
  isRange?: boolean;
  className?: string;
}

export function CostLineItem({
  name,
  description,
  amount,
  quantity,
  isRange = false,
  className,
}: CostLineItemProps) {
  const isRangeType = typeof amount === 'object' && 'low' in amount;

  return (
    <div className={cn('flex items-start justify-between gap-4 py-3', className)}>
      <div className="flex-1 min-w-0">
        <p className="font-medium">{name}</p>
        {description && (
          <p className="text-sm text-muted-foreground truncate">{description}</p>
        )}
        {quantity && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {quantity.value.toLocaleString()} {quantity.unit}
          </p>
        )}
      </div>
      <div className="text-right shrink-0">
        {isRangeType ? (
          <>
            <p className="font-semibold">{formatCurrency((amount as CostRange).mid)}</p>
            <p className="text-xs text-muted-foreground">
              {formatCurrency((amount as CostRange).low)} – {formatCurrency((amount as CostRange).high)}
            </p>
          </>
        ) : (
          <p className="font-semibold">{formatCurrency(amount as number)}</p>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// ROI INDICATOR
// =============================================================================

interface ROIIndicatorProps {
  roi: number;
  valueAdd?: CostRange;
  cost?: CostRange;
  size?: 'sm' | 'default';
  className?: string;
}

export function ROIIndicator({
  roi,
  valueAdd,
  cost,
  size = 'default',
  className,
}: ROIIndicatorProps) {
  const roiPercent = Math.round(roi * 100);
  const isPositive = roi >= 0.5;

  const sizeStyles = {
    sm: { icon: 'h-4 w-4', text: 'text-sm', value: 'text-lg' },
    default: { icon: 'h-5 w-5', text: 'text-base', value: 'text-2xl' },
  };

  return (
    <div className={cn('rounded-lg border p-4', className)}>
      <div className="flex items-center gap-2 mb-2">
        {isPositive ? (
          <TrendingUp className={cn('text-green-600', sizeStyles[size].icon)} />
        ) : (
          <TrendingDown className={cn('text-amber-600', sizeStyles[size].icon)} />
        )}
        <span className={cn('font-medium', sizeStyles[size].text)}>Estimated ROI</span>
      </div>
      <p className={cn('font-bold', sizeStyles[size].value, isPositive ? 'text-green-600' : 'text-amber-600')}>
        {roiPercent}%
      </p>
      {valueAdd && (
        <p className="text-sm text-muted-foreground mt-1">
          Adds {formatCurrency(valueAdd.mid)} to home value
        </p>
      )}
    </div>
  );
}

// =============================================================================
// BUDGET METER
// =============================================================================

interface BudgetMeterProps {
  budget: number;
  spent: number;
  committed?: number;
  showLabels?: boolean;
  className?: string;
}

export function BudgetMeter({
  budget,
  spent,
  committed = 0,
  showLabels = true,
  className,
}: BudgetMeterProps) {
  const spentPercent = Math.min(100, (spent / budget) * 100);
  const committedPercent = Math.min(100 - spentPercent, (committed / budget) * 100);
  const remaining = budget - spent - committed;
  const remainingPercent = 100 - spentPercent - committedPercent;

  const isOverBudget = spent + committed > budget;

  return (
    <div className={cn('space-y-2', className)}>
      <div className="h-4 w-full rounded-full bg-muted overflow-hidden flex">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${spentPercent}%` }}
        />
        {committedPercent > 0 && (
          <div
            className="h-full bg-primary/50 transition-all duration-300"
            style={{ width: `${committedPercent}%` }}
          />
        )}
      </div>

      {showLabels && (
        <div className="flex justify-between text-sm">
          <div>
            <span className="font-medium">{formatCurrency(spent)}</span>
            <span className="text-muted-foreground"> spent</span>
            {committed > 0 && (
              <span className="text-muted-foreground">
                {' '}• {formatCurrency(committed)} committed
              </span>
            )}
          </div>
          <div className={cn(isOverBudget ? 'text-red-600' : 'text-muted-foreground')}>
            {isOverBudget ? (
              <span className="font-medium">
                {formatCurrency(Math.abs(remaining))} over budget
              </span>
            ) : (
              <span>
                {formatCurrency(remaining)} of {formatCurrency(budget)} remaining
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// DISCLAIMER
// =============================================================================

interface CostDisclaimerProps {
  className?: string;
}

export function CostDisclaimer({ className }: CostDisclaimerProps) {
  return (
    <div className={cn('flex gap-3 rounded-lg border bg-muted/30 p-4', className)}>
      <Info className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
      <div className="text-sm text-muted-foreground">
        <p className="font-medium text-foreground mb-1">Estimate Disclaimer</p>
        <p>
          These estimates are based on regional averages and may vary based on specific
          materials, contractor rates, site conditions, and current market factors.
          We recommend getting multiple quotes from licensed contractors for accurate pricing.
        </p>
      </div>
    </div>
  );
}
