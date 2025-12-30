'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { SEASONS, TIME_OF_DAY } from '@/lib/constants';
import { Sun, Moon, Sunrise, Sunset, Cloud } from 'lucide-react';

// =============================================================================
// SEASON SELECTOR
// =============================================================================

interface SeasonSelectorProps {
  value?: keyof typeof SEASONS;
  onChange: (season: keyof typeof SEASONS) => void;
  showLabels?: boolean;
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function SeasonSelector({
  value,
  onChange,
  showLabels = true,
  size = 'default',
  className,
}: SeasonSelectorProps) {
  const sizeStyles = {
    sm: { button: 'p-2', icon: 'text-lg', label: 'text-xs' },
    default: { button: 'p-3', icon: 'text-2xl', label: 'text-sm' },
    lg: { button: 'p-4', icon: 'text-3xl', label: 'text-base' },
  };

  const seasonColors = {
    spring: 'hover:bg-pink-50 hover:border-pink-300 data-[selected=true]:bg-pink-50 data-[selected=true]:border-pink-400',
    summer: 'hover:bg-yellow-50 hover:border-yellow-300 data-[selected=true]:bg-yellow-50 data-[selected=true]:border-yellow-400',
    fall: 'hover:bg-orange-50 hover:border-orange-300 data-[selected=true]:bg-orange-50 data-[selected=true]:border-orange-400',
    winter: 'hover:bg-blue-50 hover:border-blue-300 data-[selected=true]:bg-blue-50 data-[selected=true]:border-blue-400',
  };

  return (
    <div className={cn('flex gap-2', className)}>
      {Object.entries(SEASONS).map(([key, season]) => (
        <button
          key={key}
          type="button"
          data-selected={value === key}
          onClick={() => onChange(key as keyof typeof SEASONS)}
          className={cn(
            'flex flex-col items-center gap-1 rounded-lg border transition-all',
            sizeStyles[size].button,
            seasonColors[key as keyof typeof seasonColors],
            value === key && 'ring-2 ring-offset-2'
          )}
        >
          <span className={sizeStyles[size].icon}>{season.icon}</span>
          {showLabels && (
            <span className={cn('font-medium', sizeStyles[size].label)}>
              {season.name}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

// =============================================================================
// TIME OF DAY SELECTOR
// =============================================================================

interface TimeOfDaySelectorProps {
  value?: keyof typeof TIME_OF_DAY;
  onChange: (time: keyof typeof TIME_OF_DAY) => void;
  showLabels?: boolean;
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function TimeOfDaySelector({
  value,
  onChange,
  showLabels = true,
  size = 'default',
  className,
}: TimeOfDaySelectorProps) {
  const sizeStyles = {
    sm: { button: 'p-2', icon: 'h-4 w-4', label: 'text-xs' },
    default: { button: 'p-3', icon: 'h-5 w-5', label: 'text-sm' },
    lg: { button: 'p-4', icon: 'h-6 w-6', label: 'text-base' },
  };

  const timeIcons = {
    morning: Sunrise,
    midday: Sun,
    afternoon: Cloud,
    evening: Sunset,
    night: Moon,
  };

  const timeColors = {
    morning: 'hover:bg-orange-50 hover:border-orange-300 data-[selected=true]:bg-orange-50 data-[selected=true]:border-orange-400 data-[selected=true]:text-orange-600',
    midday: 'hover:bg-yellow-50 hover:border-yellow-300 data-[selected=true]:bg-yellow-50 data-[selected=true]:border-yellow-400 data-[selected=true]:text-yellow-600',
    afternoon: 'hover:bg-amber-50 hover:border-amber-300 data-[selected=true]:bg-amber-50 data-[selected=true]:border-amber-400 data-[selected=true]:text-amber-600',
    evening: 'hover:bg-purple-50 hover:border-purple-300 data-[selected=true]:bg-purple-50 data-[selected=true]:border-purple-400 data-[selected=true]:text-purple-600',
    night: 'hover:bg-indigo-50 hover:border-indigo-300 data-[selected=true]:bg-indigo-50 data-[selected=true]:border-indigo-400 data-[selected=true]:text-indigo-600',
  };

  return (
    <div className={cn('flex gap-2', className)}>
      {Object.entries(TIME_OF_DAY).map(([key, time]) => {
        const Icon = timeIcons[key as keyof typeof timeIcons];
        return (
          <button
            key={key}
            type="button"
            data-selected={value === key}
            onClick={() => onChange(key as keyof typeof TIME_OF_DAY)}
            className={cn(
              'flex flex-col items-center gap-1 rounded-lg border transition-all',
              sizeStyles[size].button,
              timeColors[key as keyof typeof timeColors],
              value === key && 'ring-2 ring-offset-2'
            )}
          >
            <Icon className={sizeStyles[size].icon} />
            {showLabels && (
              <span className={cn('font-medium', sizeStyles[size].label)}>
                {time.name}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// =============================================================================
// COMBINED VISUALIZATION SETTINGS
// =============================================================================

interface VisualizationSettingsProps {
  season?: keyof typeof SEASONS;
  timeOfDay?: keyof typeof TIME_OF_DAY;
  onSeasonChange: (season: keyof typeof SEASONS) => void;
  onTimeChange: (time: keyof typeof TIME_OF_DAY) => void;
  layout?: 'horizontal' | 'vertical';
  className?: string;
}

export function VisualizationSettings({
  season,
  timeOfDay,
  onSeasonChange,
  onTimeChange,
  layout = 'vertical',
  className,
}: VisualizationSettingsProps) {
  if (layout === 'horizontal') {
    return (
      <div className={cn('flex flex-wrap gap-6', className)}>
        <div className="space-y-2">
          <label className="text-sm font-medium">Season</label>
          <SeasonSelector value={season} onChange={onSeasonChange} size="sm" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Time of Day</label>
          <TimeOfDaySelector value={timeOfDay} onChange={onTimeChange} size="sm" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="space-y-2">
        <label className="text-sm font-medium">Season</label>
        <SeasonSelector value={season} onChange={onSeasonChange} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Time of Day</label>
        <TimeOfDaySelector value={timeOfDay} onChange={onTimeChange} />
      </div>
    </div>
  );
}

// =============================================================================
// PLANT MATURITY SLIDER
// =============================================================================

interface PlantMaturitySliderProps {
  value: number; // Years 1-10
  onChange: (years: number) => void;
  min?: number;
  max?: number;
  className?: string;
}

export function PlantMaturitySlider({
  value,
  onChange,
  min = 1,
  max = 10,
  className,
}: PlantMaturitySliderProps) {
  const years = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">Plant Maturity</label>
        <span className="text-sm text-muted-foreground">
          {value} {value === 1 ? 'year' : 'years'}
        </span>
      </div>
      
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
        />
        <div className="flex justify-between mt-1">
          {years.filter((_, i) => i % 3 === 0 || i === years.length - 1).map((year) => (
            <span key={year} className="text-xs text-muted-foreground">
              {year}y
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-green-300" />
          Young
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
          Established
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-green-700" />
          Mature
        </span>
      </div>
    </div>
  );
}
