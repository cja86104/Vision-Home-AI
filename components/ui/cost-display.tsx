'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils/format';
import { AlertCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';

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
  showMid?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function CostRangeDisplay({
  range,
  label,
  showMid = true,
  size = 'md',
  className,
}: CostRangeDisplayProps) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const midSizeClasses = {
    sm: 'text-lg font-semibold',
    md: 'text-2xl font-bold',
    lg: 'text-3xl font-bold',
  };

  return (
    <div className={cn('space-y-1', className)}>
      {label && (
        <p className="text-sm text-muted-foreground">{label}</p>
      )}
      {showMid && (
        <p className={cn(midSizeClasses[size])}>
          {formatCurrency(range.mid)}
        </p>
      )}
      <p className={cn(sizeClasses[size], 'text-muted-foreground')}>
        {formatCurrency(range.low)} - {formatCurrency(range.high)}
      </p>
    </div>
  );
}

// =============================================================================
// COST COMPARISON
// =============================================================================

interface CostComparisonProps {
  original: CostRange;
  current: CostRange;
  label?: string;
  className?: string;
}

export function CostComparison({
  original,
  current,
  label,
  className,
}: CostComparisonProps) {
  const difference = current.mid - original.mid;
  const percentChange = original.mid > 0 
    ? ((difference / original.mid) * 100).toFixed(1)
    : '0';
  
  const isIncrease = difference > 0;
  const isDecrease = difference < 0;

  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      )}
      <div className="flex items-center gap-4">
        <div>
          <p className="text-2xl font-bold">{formatCurrency(current.mid)}</p>
          <p className="text-sm text-muted-foreground">
            {formatCurrency(current.low)} - {formatCurrency(current.high)}
          </p>
        </div>
        <div className={cn(
          'flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium',
          isIncrease && 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
          isDecrease && 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
          !isIncrease && !isDecrease && 'bg-muted text-muted-foreground'
        )}>
          {isIncrease && <TrendingUp className="h-4 w-4" />}
          {isDecrease && <TrendingDown className="h-4 w-4" />}
          {!isIncrease && !isDecrease && <Minus className="h-4 w-4" />}
          <span>
            {isIncrease && '+'}
            {percentChange}%
          </span>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// COST BREAKDOWN
// =============================================================================

interface CostBreakdownItem {
  name: string;
  description?: string;
  cost: CostRange;
  percentage?: number;
}

interface CostBreakdownProps {
  items: CostBreakdownItem[];
  total: CostRange;
  className?: string;
}

export function CostBreakdown({ items, total, className }: CostBreakdownProps) {
  return (
    <div className={cn('space-y-4', className)}>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between py-2 border-b last:border-0"
          >
            <div className="flex-1">
              <p className="font-medium">{item.name}</p>
              {item.description && (
                <p className="text-sm text-muted-foreground">{item.description}</p>
              )}
            </div>
            <div className="text-right">
              <p className="font-medium">{formatCurrency(item.cost.mid)}</p>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(item.cost.low)} - {formatCurrency(item.cost.high)}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between pt-4 border-t-2">
        <p className="text-lg font-semibold">Total</p>
        <div className="text-right">
          <p className="text-lg font-bold">{formatCurrency(total.mid)}</p>
          <p className="text-sm text-muted-foreground">
            {formatCurrency(total.low)} - {formatCurrency(total.high)}
          </p>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// COST DISCLAIMER
// =============================================================================

interface CostDisclaimerProps {
  className?: string;
}

export function CostDisclaimer({ className }: CostDisclaimerProps) {
  return (
    <div className={cn(
      'flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-800 dark:bg-amber-950/50',
      className
    )}>
      <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
      <div className="space-y-1">
        <p className="font-medium text-amber-800 dark:text-amber-200">
          Cost Estimate Disclaimer
        </p>
        <p className="text-amber-700 dark:text-amber-300">
          These estimates are for planning purposes only and are based on average regional costs.
          Actual costs may vary significantly based on specific materials, labor rates, site conditions,
          permits, and other factors. We recommend getting quotes from licensed contractors for accurate pricing.
        </p>
      </div>
    </div>
  );
}

// =============================================================================
// COST SUMMARY CARD
// =============================================================================

interface CostSummaryCardProps {
  title: string;
  materialCost: CostRange;
  laborCost: CostRange;
  totalCost: CostRange;
  className?: string;
}

export function CostSummaryCard({
  title,
  materialCost,
  laborCost,
  totalCost,
  className,
}: CostSummaryCardProps) {
  return (
    <div className={cn('rounded-lg border bg-card p-6 space-y-4', className)}>
      <h3 className="font-semibold text-lg">{title}</h3>
      
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Materials</p>
          <p className="text-xl font-semibold">{formatCurrency(materialCost.mid)}</p>
          <p className="text-xs text-muted-foreground">
            {formatCurrency(materialCost.low)} - {formatCurrency(materialCost.high)}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground mb-1">Labor</p>
          <p className="text-xl font-semibold">{formatCurrency(laborCost.mid)}</p>
          <p className="text-xs text-muted-foreground">
            {formatCurrency(laborCost.low)} - {formatCurrency(laborCost.high)}
          </p>
        </div>
      </div>

      <div className="pt-4 border-t">
        <p className="text-sm text-muted-foreground mb-1">Total Estimated Cost</p>
        <p className="text-2xl font-bold text-primary">{formatCurrency(totalCost.mid)}</p>
        <p className="text-sm text-muted-foreground">
          Range: {formatCurrency(totalCost.low)} - {formatCurrency(totalCost.high)}
        </p>
      </div>
    </div>
  );
}
