'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Check, Lock, ChevronDown } from 'lucide-react';
import { TRANSFORMATION_TYPES, TRANSFORMATION_CATEGORIES, type TransformationTypeId, type TransformationCategoryId } from '@/lib/constants';

// =============================================================================
// TRANSFORMATION TYPE SELECTOR
// =============================================================================

interface TransformationTypeSelectorProps {
  value?: TransformationTypeId;
  onChange: (type: TransformationTypeId) => void;
  lockedTypes?: TransformationTypeId[];
  showCategories?: boolean;
  showDescriptions?: boolean;
  columns?: 2 | 3 | 4;
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function TransformationTypeSelector({
  value,
  onChange,
  lockedTypes = [],
  showCategories = true,
  showDescriptions = false,
  columns = 4,
  size = 'default',
  className,
}: TransformationTypeSelectorProps) {
  const [expandedCategory, setExpandedCategory] = React.useState<TransformationCategoryId | null>(null);

  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  };

  const sizeStyles = {
    sm: { card: 'p-2', icon: 'text-lg', name: 'text-xs', desc: 'text-xs' },
    default: { card: 'p-3', icon: 'text-2xl', name: 'text-sm', desc: 'text-xs' },
    lg: { card: 'p-4', icon: 'text-3xl', name: 'text-base', desc: 'text-sm' },
  };

  const typesByCategory = React.useMemo(() => {
    const grouped: Record<TransformationCategoryId, typeof TRANSFORMATION_TYPES[keyof typeof TRANSFORMATION_TYPES][]> = {
      exterior: [],
      outdoor: [],
      landscaping: [],
      interior: [],
    };

    Object.values(TRANSFORMATION_TYPES).forEach((type) => {
      if (grouped[type.category as TransformationCategoryId]) {
        grouped[type.category as TransformationCategoryId].push(type);
      }
    });

    return grouped;
  }, []);

  if (showCategories) {
    return (
      <div className={cn('space-y-4', className)}>
        {Object.entries(TRANSFORMATION_CATEGORIES).map(([catId, category]) => {
          const types = typesByCategory[catId as TransformationCategoryId];
          if (!types || types.length === 0) return null;

          const isExpanded = expandedCategory === catId || expandedCategory === null;

          return (
            <div key={catId} className="space-y-2">
              <button
                type="button"
                onClick={() => setExpandedCategory(expandedCategory === catId ? null : catId as TransformationCategoryId)}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors w-full"
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
                <ChevronDown className={cn('h-4 w-4 ml-auto transition-transform', isExpanded && 'rotate-180')} />
              </button>

              {isExpanded && (
                <div className={cn('grid gap-2', gridCols[columns])}>
                  {types.map((type) => {
                    const isLocked = lockedTypes.includes(type.id as TransformationTypeId);
                    const isSelected = value === type.id;

                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => !isLocked && onChange(type.id as TransformationTypeId)}
                        disabled={isLocked}
                        className={cn(
                          'relative flex flex-col items-center gap-1 rounded-lg border text-center transition-all',
                          sizeStyles[size].card,
                          isSelected
                            ? 'border-primary bg-primary/5 ring-2 ring-primary'
                            : 'hover:border-primary/50 hover:bg-muted/50',
                          isLocked && 'opacity-50 cursor-not-allowed'
                        )}
                      >
                        {isSelected && (
                          <div className="absolute right-1.5 top-1.5">
                            <Check className="h-4 w-4 text-primary" />
                          </div>
                        )}
                        {isLocked && (
                          <div className="absolute right-1.5 top-1.5">
                            <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                          </div>
                        )}
                        <span className={sizeStyles[size].icon}>{type.icon}</span>
                        <span className={cn('font-medium', sizeStyles[size].name)}>{type.name}</span>
                        {showDescriptions && (
                          <span className={cn('text-muted-foreground line-clamp-2', sizeStyles[size].desc)}>
                            {type.description}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Flat list without categories
  return (
    <div className={cn('grid gap-2', gridCols[columns], className)}>
      {Object.values(TRANSFORMATION_TYPES).map((type) => {
        const isLocked = lockedTypes.includes(type.id as TransformationTypeId);
        const isSelected = value === type.id;

        return (
          <button
            key={type.id}
            type="button"
            onClick={() => !isLocked && onChange(type.id as TransformationTypeId)}
            disabled={isLocked}
            className={cn(
              'relative flex flex-col items-center gap-1 rounded-lg border text-center transition-all',
              sizeStyles[size].card,
              isSelected
                ? 'border-primary bg-primary/5 ring-2 ring-primary'
                : 'hover:border-primary/50 hover:bg-muted/50',
              isLocked && 'opacity-50 cursor-not-allowed'
            )}
          >
            {isSelected && (
              <div className="absolute right-1.5 top-1.5">
                <Check className="h-4 w-4 text-primary" />
              </div>
            )}
            {isLocked && (
              <div className="absolute right-1.5 top-1.5">
                <Lock className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            )}
            <span className={sizeStyles[size].icon}>{type.icon}</span>
            <span className={cn('font-medium', sizeStyles[size].name)}>{type.name}</span>
          </button>
        );
      })}
    </div>
  );
}

// =============================================================================
// MULTI-SELECT VERSION
// =============================================================================

interface TransformationTypeMultiSelectProps {
  values: TransformationTypeId[];
  onChange: (types: TransformationTypeId[]) => void;
  maxSelections?: number;
  lockedTypes?: TransformationTypeId[];
  showCategories?: boolean;
  columns?: 2 | 3 | 4;
  className?: string;
}

export function TransformationTypeMultiSelect({
  values,
  onChange,
  maxSelections,
  lockedTypes = [],
  showCategories = true,
  columns = 4,
  className,
}: TransformationTypeMultiSelectProps) {
  const handleToggle = (typeId: TransformationTypeId) => {
    if (values.includes(typeId)) {
      onChange(values.filter((v) => v !== typeId));
    } else if (!maxSelections || values.length < maxSelections) {
      onChange([...values, typeId]);
    }
  };

  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  };

  const typesByCategory = React.useMemo(() => {
    const grouped: Record<string, typeof TRANSFORMATION_TYPES[keyof typeof TRANSFORMATION_TYPES][]> = {};
    Object.values(TRANSFORMATION_TYPES).forEach((type) => {
      if (!grouped[type.category]) grouped[type.category] = [];
      grouped[type.category].push(type);
    });
    return grouped;
  }, []);

  if (showCategories) {
    return (
      <div className={cn('space-y-6', className)}>
        {Object.entries(TRANSFORMATION_CATEGORIES).map(([catId, category]) => {
          const types = typesByCategory[catId];
          if (!types || types.length === 0) return null;

          return (
            <div key={catId} className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </div>

              <div className={cn('grid gap-2', gridCols[columns])}>
                {types.map((type) => {
                  const isLocked = lockedTypes.includes(type.id as TransformationTypeId);
                  const isSelected = values.includes(type.id as TransformationTypeId);
                  const canSelect = !maxSelections || values.length < maxSelections || isSelected;

                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => !isLocked && canSelect && handleToggle(type.id as TransformationTypeId)}
                      disabled={isLocked || !canSelect}
                      className={cn(
                        'relative flex flex-col items-center gap-1 rounded-lg border p-3 text-center transition-all',
                        isSelected
                          ? 'border-primary bg-primary/5 ring-2 ring-primary'
                          : 'hover:border-primary/50 hover:bg-muted/50',
                        (isLocked || !canSelect) && 'opacity-50 cursor-not-allowed'
                      )}
                    >
                      {isSelected && (
                        <div className="absolute right-1.5 top-1.5 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                          <Check className="h-3 w-3 text-primary-foreground" />
                        </div>
                      )}
                      <span className="text-2xl">{type.icon}</span>
                      <span className="text-sm font-medium">{type.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn('grid gap-2', gridCols[columns], className)}>
      {Object.values(TRANSFORMATION_TYPES).map((type) => {
        const isLocked = lockedTypes.includes(type.id as TransformationTypeId);
        const isSelected = values.includes(type.id as TransformationTypeId);
        const canSelect = !maxSelections || values.length < maxSelections || isSelected;

        return (
          <button
            key={type.id}
            type="button"
            onClick={() => !isLocked && canSelect && handleToggle(type.id as TransformationTypeId)}
            disabled={isLocked || !canSelect}
            className={cn(
              'relative flex flex-col items-center gap-1 rounded-lg border p-3 text-center transition-all',
              isSelected
                ? 'border-primary bg-primary/5 ring-2 ring-primary'
                : 'hover:border-primary/50 hover:bg-muted/50',
              (isLocked || !canSelect) && 'opacity-50 cursor-not-allowed'
            )}
          >
            {isSelected && (
              <div className="absolute right-1.5 top-1.5 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                <Check className="h-3 w-3 text-primary-foreground" />
              </div>
            )}
            <span className="text-2xl">{type.icon}</span>
            <span className="text-sm font-medium">{type.name}</span>
          </button>
        );
      })}
    </div>
  );
}

// =============================================================================
// SELECTED TYPES DISPLAY
// =============================================================================

interface SelectedTypesDisplayProps {
  types: TransformationTypeId[];
  onRemove?: (type: TransformationTypeId) => void;
  className?: string;
}

export function SelectedTypesDisplay({
  types,
  onRemove,
  className,
}: SelectedTypesDisplayProps) {
  if (types.length === 0) return null;

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {types.map((typeId) => {
        const type = TRANSFORMATION_TYPES[typeId];
        if (!type) return null;

        return (
          <div
            key={typeId}
            className="inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1"
          >
            <span>{type.icon}</span>
            <span className="text-sm font-medium">{type.name}</span>
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(typeId)}
                className="ml-1 hover:text-destructive"
              >
                ×
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
