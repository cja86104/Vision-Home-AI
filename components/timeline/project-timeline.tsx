'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Check, Circle, Clock, AlertCircle } from 'lucide-react';
import { PROJECT_PHASES } from '@/lib/constants';
import { formatCurrency, formatDayRange } from '@/lib/utils/format';

// =============================================================================
// TYPES
// =============================================================================

interface TimelinePhase {
  id: string;
  name: string;
  status: 'pending' | 'active' | 'completed' | 'skipped';
  startDay?: number;
  endDay?: number;
  cost?: number;
  notes?: string;
  transformationType?: string;
  transformationIcon?: string;
}

// =============================================================================
// PROJECT TIMELINE
// =============================================================================

interface ProjectTimelineProps {
  phases: TimelinePhase[];
  currentPhaseId?: string;
  showCosts?: boolean;
  showDays?: boolean;
  orientation?: 'vertical' | 'horizontal';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function ProjectTimeline({
  phases,
  currentPhaseId,
  showCosts = true,
  showDays = true,
  orientation = 'vertical',
  size = 'default',
  className,
}: ProjectTimelineProps) {
  const sizeStyles = {
    sm: { dot: 'h-6 w-6', icon: 'h-3 w-3', name: 'text-sm', detail: 'text-xs' },
    default: { dot: 'h-8 w-8', icon: 'h-4 w-4', name: 'text-base', detail: 'text-sm' },
    lg: { dot: 'h-10 w-10', icon: 'h-5 w-5', name: 'text-lg', detail: 'text-base' },
  };

  const statusConfig = {
    pending: {
      dotClass: 'bg-muted border-2 border-muted-foreground/30',
      lineClass: 'bg-muted',
      icon: Circle,
      iconClass: 'text-muted-foreground/50',
    },
    active: {
      dotClass: 'bg-primary border-2 border-primary animate-pulse',
      lineClass: 'bg-primary/30',
      icon: Clock,
      iconClass: 'text-primary-foreground',
    },
    completed: {
      dotClass: 'bg-green-500 border-2 border-green-500',
      lineClass: 'bg-green-500',
      icon: Check,
      iconClass: 'text-white',
    },
    skipped: {
      dotClass: 'bg-muted border-2 border-dashed border-muted-foreground/30',
      lineClass: 'bg-muted border-dashed',
      icon: AlertCircle,
      iconClass: 'text-muted-foreground/50',
    },
  };

  if (orientation === 'horizontal') {
    return (
      <div className={cn('relative', className)}>
        <div className="flex items-start justify-between">
          {phases.map((phase, index) => {
            const config = statusConfig[phase.status];
            const Icon = config.icon;
            const isLast = index === phases.length - 1;

            return (
              <div key={phase.id} className="flex-1 relative">
                <div className="flex flex-col items-center">
                  {/* Dot */}
                  <div
                    className={cn(
                      'rounded-full flex items-center justify-center z-10',
                      sizeStyles[size].dot,
                      config.dotClass
                    )}
                  >
                    {phase.transformationIcon ? (
                      <span className="text-sm">{phase.transformationIcon}</span>
                    ) : (
                      <Icon className={cn(sizeStyles[size].icon, config.iconClass)} />
                    )}
                  </div>

                  {/* Content */}
                  <div className="mt-2 text-center">
                    <p className={cn('font-medium', sizeStyles[size].name)}>{phase.name}</p>
                    {showDays && phase.startDay !== undefined && phase.endDay !== undefined && (
                      <p className={cn('text-muted-foreground', sizeStyles[size].detail)}>
                        Days {phase.startDay}-{phase.endDay}
                      </p>
                    )}
                    {showCosts && phase.cost !== undefined && (
                      <p className={cn('font-medium text-primary', sizeStyles[size].detail)}>
                        {formatCurrency(phase.cost)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Connector Line */}
                {!isLast && (
                  <div
                    className={cn(
                      'absolute top-4 left-1/2 w-full h-0.5',
                      config.lineClass
                    )}
                    style={{ transform: 'translateY(-50%)' }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Vertical orientation
  return (
    <div className={cn('relative', className)}>
      {phases.map((phase, index) => {
        const config = statusConfig[phase.status];
        const Icon = config.icon;
        const isLast = index === phases.length - 1;

        return (
          <div key={phase.id} className="relative flex gap-4 pb-8 last:pb-0">
            {/* Timeline track */}
            <div className="flex flex-col items-center">
              {/* Dot */}
              <div
                className={cn(
                  'rounded-full flex items-center justify-center z-10 shrink-0',
                  sizeStyles[size].dot,
                  config.dotClass
                )}
              >
                {phase.transformationIcon ? (
                  <span className="text-sm">{phase.transformationIcon}</span>
                ) : (
                  <Icon className={cn(sizeStyles[size].icon, config.iconClass)} />
                )}
              </div>

              {/* Line */}
              {!isLast && (
                <div className={cn('w-0.5 flex-1 mt-2', config.lineClass)} />
              )}
            </div>

            {/* Content */}
            <div className="flex-1 pt-0.5 min-w-0">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className={cn('font-medium', sizeStyles[size].name)}>{phase.name}</p>
                  {phase.transformationType && (
                    <p className={cn('text-muted-foreground', sizeStyles[size].detail)}>
                      {phase.transformationType}
                    </p>
                  )}
                  {phase.notes && (
                    <p className={cn('text-muted-foreground mt-1', sizeStyles[size].detail)}>
                      {phase.notes}
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  {showDays && phase.startDay !== undefined && phase.endDay !== undefined && (
                    <p className={cn('text-muted-foreground', sizeStyles[size].detail)}>
                      Days {phase.startDay}-{phase.endDay}
                    </p>
                  )}
                  {showCosts && phase.cost !== undefined && (
                    <p className={cn('font-medium', sizeStyles[size].detail)}>
                      {formatCurrency(phase.cost)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// =============================================================================
// PHASE PROGRESS BAR
// =============================================================================

interface PhaseProgressBarProps {
  phases: Array<{
    id: string;
    name: string;
    status: 'pending' | 'active' | 'completed';
    color?: string;
  }>;
  showLabels?: boolean;
  className?: string;
}

export function PhaseProgressBar({
  phases,
  showLabels = true,
  className,
}: PhaseProgressBarProps) {
  const completedCount = phases.filter((p) => p.status === 'completed').length;
  const activeIndex = phases.findIndex((p) => p.status === 'active');
  const progress = ((completedCount + (activeIndex >= 0 ? 0.5 : 0)) / phases.length) * 100;

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex h-2 w-full rounded-full bg-muted overflow-hidden">
        {phases.map((phase, index) => (
          <div
            key={phase.id}
            className={cn(
              'h-full flex-1 transition-colors',
              phase.status === 'completed' && 'bg-green-500',
              phase.status === 'active' && 'bg-primary animate-pulse',
              phase.status === 'pending' && 'bg-muted',
              index > 0 && 'border-l border-background'
            )}
            style={phase.color && phase.status === 'completed' ? { backgroundColor: phase.color } : undefined}
          />
        ))}
      </div>

      {showLabels && (
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{completedCount} of {phases.length} phases complete</span>
          <span>{Math.round(progress)}%</span>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// PROJECT STACK TIMELINE
// =============================================================================

interface ProjectStackPhase {
  phaseNumber: number;
  transformationType: string;
  transformationName: string;
  startDay: number;
  endDay: number;
  cost: number;
  cumulativeCost: number;
}

interface ProjectStackTimelineProps {
  phases: ProjectStackPhase[];
  currentPhase?: number;
  className?: string;
}

export function ProjectStackTimeline({
  phases,
  currentPhase,
  className,
}: ProjectStackTimelineProps) {
  const totalDays = phases.length > 0 ? phases[phases.length - 1].endDay : 0;
  const totalCost = phases.length > 0 ? phases[phases.length - 1].cumulativeCost : 0;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Summary */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {phases.length} phases • ~{totalDays} days
        </span>
        <span className="font-medium">Total: {formatCurrency(totalCost)}</span>
      </div>

      {/* Timeline */}
      <div className="space-y-3">
        {phases.map((phase) => {
          const isActive = currentPhase === phase.phaseNumber;
          const isCompleted = currentPhase !== undefined && currentPhase > phase.phaseNumber;

          return (
            <div
              key={phase.phaseNumber}
              className={cn(
                'rounded-lg border p-4 transition-all',
                isActive && 'border-primary bg-primary/5 ring-2 ring-primary',
                isCompleted && 'border-green-300 bg-green-50/50 dark:bg-green-950/20'
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold',
                      isActive && 'bg-primary text-primary-foreground',
                      isCompleted && 'bg-green-500 text-white',
                      !isActive && !isCompleted && 'bg-muted text-muted-foreground'
                    )}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : phase.phaseNumber}
                  </div>
                  <div>
                    <p className="font-medium">{phase.transformationName}</p>
                    <p className="text-sm text-muted-foreground">
                      Days {phase.startDay}-{phase.endDay}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-medium">{formatCurrency(phase.cost)}</p>
                  <p className="text-xs text-muted-foreground">
                    Running: {formatCurrency(phase.cumulativeCost)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
