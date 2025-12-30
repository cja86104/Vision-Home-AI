'use client';

import * as React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { GripVertical, Maximize2, Download, Share2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

// =============================================================================
// IMAGE COMPARE SLIDER
// =============================================================================

interface ImageCompareSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  initialPosition?: number;
  className?: string;
}

export function ImageCompareSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Before',
  afterLabel = 'After',
  initialPosition = 50,
  className,
}: ImageCompareSliderProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [position, setPosition] = React.useState(initialPosition);
  const [isDragging, setIsDragging] = React.useState(false);

  const handleMove = React.useCallback((clientX: number) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setPosition(percentage);
  }, []);

  const handleMouseDown = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    handleMove(e.clientX);
  }, [handleMove]);

  const handleMouseMove = React.useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  }, [isDragging, handleMove]);

  const handleMouseUp = React.useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStart = React.useCallback((e: React.TouchEvent) => {
    setIsDragging(true);
    handleMove(e.touches[0].clientX);
  }, [handleMove]);

  const handleTouchMove = React.useCallback((e: TouchEvent) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  }, [isDragging, handleMove]);

  React.useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp, handleTouchMove]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative aspect-video overflow-hidden rounded-xl select-none cursor-ew-resize',
        className
      )}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      {/* After Image (Background) */}
      <div className="absolute inset-0">
        <Image
          src={afterSrc}
          alt={afterLabel}
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Before Image (Clipped) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Image
          src={beforeSrc}
          alt={beforeLabel}
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Slider Handle */}
      <div
        className="absolute top-0 bottom-0 w-1 bg-white shadow-lg cursor-ew-resize z-10"
        style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white shadow-lg flex items-center justify-center">
          <GripVertical className="h-5 w-5 text-gray-600" />
        </div>
      </div>

      {/* Labels */}
      <div className="absolute top-3 left-3 px-2 py-1 rounded bg-black/70 text-white text-xs font-medium">
        {beforeLabel}
      </div>
      <div className="absolute top-3 right-3 px-2 py-1 rounded bg-black/70 text-white text-xs font-medium">
        {afterLabel}
      </div>

      {/* Instructions */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-black/70 text-white text-xs pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
        Drag to compare
      </div>
    </div>
  );
}

// =============================================================================
// SIDE BY SIDE COMPARE
// =============================================================================

interface SideBySideCompareProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
}

export function SideBySideCompare({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Before',
  afterLabel = 'After',
  className,
}: SideBySideCompareProps) {
  return (
    <div className={cn('grid gap-4 sm:grid-cols-2', className)}>
      <div className="relative">
        <div className="aspect-video relative rounded-xl overflow-hidden">
          <Image
            src={beforeSrc}
            alt={beforeLabel}
            fill
            className="object-cover"
          />
        </div>
        <div className="absolute top-3 left-3 px-2 py-1 rounded bg-black/70 text-white text-xs font-medium">
          {beforeLabel}
        </div>
      </div>
      <div className="relative">
        <div className="aspect-video relative rounded-xl overflow-hidden border-2 border-primary">
          <Image
            src={afterSrc}
            alt={afterLabel}
            fill
            className="object-cover"
          />
        </div>
        <div className="absolute top-3 left-3 px-2 py-1 rounded bg-primary text-primary-foreground text-xs font-medium">
          {afterLabel}
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// MULTI COMPARE (3+ options)
// =============================================================================

interface MultiCompareProps {
  images: Array<{
    src: string;
    label: string;
    isOriginal?: boolean;
    isSelected?: boolean;
  }>;
  onSelect?: (index: number) => void;
  columns?: 2 | 3 | 4;
  className?: string;
}

export function MultiCompare({
  images,
  onSelect,
  columns = 3,
  className,
}: MultiCompareProps) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 lg:grid-cols-4',
  };

  return (
    <div className={cn('grid gap-4', gridCols[columns], className)}>
      {images.map((image, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onSelect?.(index)}
          className={cn(
            'relative text-left transition-all',
            onSelect && 'cursor-pointer',
            image.isSelected && 'ring-2 ring-primary ring-offset-2 rounded-xl'
          )}
        >
          <div className="aspect-video relative rounded-xl overflow-hidden">
            <Image
              src={image.src}
              alt={image.label}
              fill
              className="object-cover"
            />
          </div>
          <div
            className={cn(
              'absolute top-2 left-2 px-2 py-1 rounded text-xs font-medium',
              image.isOriginal
                ? 'bg-black/70 text-white'
                : image.isSelected
                ? 'bg-primary text-primary-foreground'
                : 'bg-black/70 text-white'
            )}
          >
            {image.label}
          </div>
        </button>
      ))}
    </div>
  );
}

// =============================================================================
// COMPARISON CARD WITH ACTIONS
// =============================================================================

interface ComparisonCardProps {
  beforeSrc: string;
  afterSrc: string;
  title?: string;
  description?: string;
  transformationType?: string;
  transformationIcon?: string;
  onDownload?: () => void;
  onShare?: () => void;
  onFullscreen?: () => void;
  onReset?: () => void;
  className?: string;
}

export function ComparisonCard({
  beforeSrc,
  afterSrc,
  title,
  description,
  transformationType,
  transformationIcon,
  onDownload,
  onShare,
  onFullscreen,
  onReset,
  className,
}: ComparisonCardProps) {
  return (
    <div className={cn('rounded-xl border bg-card overflow-hidden', className)}>
      {/* Header */}
      {(title || transformationType) && (
        <div className="flex items-center justify-between gap-4 border-b px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            {transformationIcon && <span className="text-xl">{transformationIcon}</span>}
            <div className="min-w-0">
              {title && <h3 className="font-medium truncate">{title}</h3>}
              {transformationType && (
                <p className="text-sm text-muted-foreground truncate">
                  {transformationType}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onFullscreen && (
              <Button variant="ghost" size="icon" onClick={onFullscreen}>
                <Maximize2 className="h-4 w-4" />
              </Button>
            )}
            {onDownload && (
              <Button variant="ghost" size="icon" onClick={onDownload}>
                <Download className="h-4 w-4" />
              </Button>
            )}
            {onShare && (
              <Button variant="ghost" size="icon" onClick={onShare}>
                <Share2 className="h-4 w-4" />
              </Button>
            )}
            {onReset && (
              <Button variant="ghost" size="icon" onClick={onReset}>
                <RotateCcw className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Comparison Slider */}
      <ImageCompareSlider
        beforeSrc={beforeSrc}
        afterSrc={afterSrc}
        className="rounded-none"
      />

      {/* Description */}
      {description && (
        <div className="px-4 py-3 border-t">
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// TRANSFORMATION GALLERY
// =============================================================================

interface TransformationGalleryProps {
  transformations: Array<{
    id: string;
    beforeSrc: string;
    afterSrc: string;
    label: string;
    type: string;
    icon?: string;
  }>;
  selectedId?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

export function TransformationGallery({
  transformations,
  selectedId,
  onSelect,
  className,
}: TransformationGalleryProps) {
  const selected = transformations.find((t) => t.id === selectedId) || transformations[0];

  return (
    <div className={cn('space-y-4', className)}>
      {/* Main View */}
      {selected && (
        <ImageCompareSlider
          beforeSrc={selected.beforeSrc}
          afterSrc={selected.afterSrc}
          beforeLabel="Original"
          afterLabel={selected.label}
        />
      )}

      {/* Thumbnails */}
      {transformations.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {transformations.map((transform) => (
            <button
              key={transform.id}
              type="button"
              onClick={() => onSelect?.(transform.id)}
              className={cn(
                'relative shrink-0 w-24 aspect-video rounded-lg overflow-hidden transition-all',
                selectedId === transform.id
                  ? 'ring-2 ring-primary'
                  : 'opacity-70 hover:opacity-100'
              )}
            >
              <Image
                src={transform.afterSrc}
                alt={transform.label}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                {transform.icon && <span>{transform.icon}</span>}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
