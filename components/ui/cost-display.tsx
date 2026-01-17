'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils/format';
import { AlertCircle, TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';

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
  size?: 'sm' | 'md' | 'default' | 'lg';
  variant?: 'default' | 'compact' | 'expanded';
  className?: string;
}

export function CostRangeDisplay({
  range,
  label,
  showMid = true,
  size = 'md',
  variant = 'default',
  className,
}: CostRangeDisplayProps) {
  // Normalize size - 'default' maps to 'md' for backwards compatibility
  const normalizedSize = size === 'default' ? 'md' : size;
  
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

  const expandedSizeStyles = {
    sm: { label: 'text-xs', low: 'text-lg', mid: 'text-2xl', high: 'text-lg', range: 'text-xs' },
    md: { label: 'text-sm', low: 'text-xl', mid: 'text-3xl', high: 'text-xl', range: 'text-sm' },
    lg: { label: 'text-base', low: 'text-2xl', mid: 'text-4xl', high: 'text-2xl', range: 'text-base' },
  };

  // Compact variant
  if (variant === 'compact') {
    return (
      <div className={cn('space-y-1', className)}>
        {label && <p className={cn('text-muted-foreground', expandedSizeStyles[normalizedSize].label)}>{label}</p>}
        <p className={cn('font-semibold', expandedSizeStyles[normalizedSize].range)}>
          {formatCurrency(range.low)} – {formatCurrency(range.high)}
        </p>
      </div>
    );
  }

  // Expanded variant - shows low/mid/high in colored boxes
  if (variant === 'expanded') {
    return (
      <div className={cn('space-y-3', className)}>
        {label && <p className={cn('font-medium', expandedSizeStyles[normalizedSize].label)}>{label}</p>}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
            <p className="text-xs font-medium text-green-600 dark:text-green-400 mb-1">Low</p>
            <p className={cn('font-bold text-green-700 dark:text-green-300', expandedSizeStyles[normalizedSize].low)}>
              {formatCurrency(range.low)}
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-primary/5 border border-primary/20">
            <p className="text-xs font-medium text-primary mb-1">Average</p>
            <p className={cn('font-bold text-primary', expandedSizeStyles[normalizedSize].mid)}>
              {formatCurrency(range.mid)}
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400 mb-1">High</p>
            <p className={cn('font-bold text-amber-700 dark:text-amber-300', expandedSizeStyles[normalizedSize].high)}>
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
      {label && (
        <p className="text-sm text-muted-foreground">{label}</p>
      )}
      {showMid && (
        <p className={cn(midSizeClasses[normalizedSize])}>
          {formatCurrency(range.mid)}
        </p>
      )}
      <p className={cn(sizeClasses[normalizedSize], 'text-muted-foreground')}>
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
// COST BREAKDOWN (List style)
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
// COST BREAKDOWN BAR (Visual bar chart style)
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
  className?: string;
}

export function CostLineItem({
  name,
  description,
  amount,
  quantity,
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
// COST DISCLAIMER (Alert style)
// =============================================================================

interface CostDisclaimerProps {
  className?: string;
  variant?: 'alert' | 'muted';
}

export function CostDisclaimer({ className, variant = 'alert' }: CostDisclaimerProps) {
  if (variant === 'muted') {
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
// COST BREAKDOWN BAR
// =============================================================================

interface CostBreakdownBarSegment {
  label: string;
  value: number;
  color: string;
}

interface CostBreakdownBarProps {
  segments: CostBreakdownBarSegment[];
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
          const width = total > 0 ? (segment.value / total) * 100 : 0;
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
                  ({total > 0 ? Math.round((segment.value / total) * 100) : 0}%)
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
  className?: string;
}

export function CostLineItem({
  name,
  description,
  amount,
  quantity,
  className,
}: CostLineItemProps) {
  const isRange = typeof amount === 'object' && 'low' in amount;
  const displayAmount = isRange ? (amount as CostRange).mid : (amount as number);
  
  return (
    <div className={cn('flex items-center justify-between py-2 border-b last:border-0', className)}>
      <div className="flex-1">
        <p className="font-medium">{name}</p>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
        {quantity && (
          <p className="text-xs text-muted-foreground">
            {quantity.value} {quantity.unit}
          </p>
        )}
      </div>
      <div className="text-right">
        <p className="font-medium">{formatCurrency(displayAmount)}</p>
        {isRange && (
          <p className="text-xs text-muted-foreground">
            {formatCurrency((amount as CostRange).low)} - {formatCurrency((amount as CostRange).high)}
          </p>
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
  valueAdd?: number;
  className?: string;
}

export function ROIIndicator({
  roi,
  valueAdd,
  className,
}: ROIIndicatorProps) {
  const isPositive = roi > 0;
  const isNegative = roi < 0;

  return (
    <div className={cn('rounded-lg border bg-card p-4', className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Estimated ROI</p>
          <div className="flex items-center gap-2 mt-1">
            <p className={cn(
              'text-2xl font-bold',
              isPositive && 'text-green-600 dark:text-green-400',
              isNegative && 'text-red-600 dark:text-red-400',
              !isPositive && !isNegative && 'text-muted-foreground'
            )}>
              {isPositive && '+'}{roi.toFixed(1)}%
            </p>
            {isPositive && <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />}
            {isNegative && <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />}
            {!isPositive && !isNegative && <Minus className="h-5 w-5 text-muted-foreground" />}
          </div>
        </div>
        {valueAdd !== undefined && (
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Value Added</p>
            <p className={cn(
              'text-lg font-semibold mt-1',
              valueAdd > 0 && 'text-green-600 dark:text-green-400',
              valueAdd < 0 && 'text-red-600 dark:text-red-400'
            )}>
              {valueAdd > 0 && '+'}{formatCurrency(valueAdd)}
            </p>
          </div>
        )}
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
