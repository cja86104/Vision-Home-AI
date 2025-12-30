'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import {
  MoreHorizontal,
  FolderOpen,
  Wand2,
  Clock,
  DollarSign,
  ChevronRight,
  Trash2,
  Archive,
  Edit,
  Copy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatRelativeTime, formatCurrency } from '@/lib/utils/format';

// =============================================================================
// TYPES
// =============================================================================

interface ProjectCardProps {
  id: string;
  name: string;
  imageUrl?: string;
  status: 'active' | 'archived' | 'completed';
  transformationCount: number;
  totalCost?: number;
  lastUpdated: string;
  address?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onArchive?: () => void;
  onDuplicate?: () => void;
  className?: string;
}

// =============================================================================
// PROJECT CARD
// =============================================================================

export function ProjectCard({
  id,
  name,
  imageUrl,
  status,
  transformationCount,
  totalCost,
  lastUpdated,
  address,
  onEdit,
  onDelete,
  onArchive,
  onDuplicate,
  className,
}: ProjectCardProps) {
  const statusStyles = {
    active: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    archived: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
    completed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  };

  return (
    <div
      className={cn(
        'group relative rounded-xl border bg-card overflow-hidden transition-all hover:shadow-lg hover:border-primary/30',
        className
      )}
    >
      {/* Image */}
      <Link href={`/projects/${id}`} className="block">
        <div className="aspect-video relative bg-muted overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <FolderOpen className="h-12 w-12 text-muted-foreground/50" />
            </div>
          )}
          
          {/* Status Badge */}
          <div className="absolute top-3 left-3">
            <span className={cn('px-2 py-1 rounded-full text-xs font-medium', statusStyles[status])}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          </div>

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
        </div>
      </Link>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <Link href={`/projects/${id}`} className="hover:underline">
              <h3 className="font-semibold truncate">{name}</h3>
            </Link>
            {address && (
              <p className="text-sm text-muted-foreground truncate">{address}</p>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onEdit && (
                <DropdownMenuItem onClick={onEdit}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              )}
              {onDuplicate && (
                <DropdownMenuItem onClick={onDuplicate}>
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicate
                </DropdownMenuItem>
              )}
              {onArchive && (
                <DropdownMenuItem onClick={onArchive}>
                  <Archive className="mr-2 h-4 w-4" />
                  {status === 'archived' ? 'Restore' : 'Archive'}
                </DropdownMenuItem>
              )}
              {onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onDelete} className="text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Stats */}
        <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Wand2 className="h-3.5 w-3.5" />
            <span>{transformationCount} transforms</span>
          </div>
          {totalCost !== undefined && totalCost > 0 && (
            <div className="flex items-center gap-1">
              <DollarSign className="h-3.5 w-3.5" />
              <span>{formatCurrency(totalCost, { compact: true })}</span>
            </div>
          )}
          <div className="flex items-center gap-1 ml-auto">
            <Clock className="h-3.5 w-3.5" />
            <span>{formatRelativeTime(lastUpdated)}</span>
          </div>
        </div>

        {/* Quick Action */}
        <Link href={`/projects/${id}/transform`}>
          <Button variant="outline" size="sm" className="w-full mt-3">
            New Transformation
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

// =============================================================================
// PROJECT CARD SKELETON
// =============================================================================

export function ProjectCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-xl border bg-card overflow-hidden', className)}>
      <div className="aspect-video bg-muted animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="h-5 w-3/4 bg-muted rounded animate-pulse" />
        <div className="h-4 w-1/2 bg-muted rounded animate-pulse" />
        <div className="flex gap-4">
          <div className="h-4 w-20 bg-muted rounded animate-pulse" />
          <div className="h-4 w-16 bg-muted rounded animate-pulse" />
        </div>
        <div className="h-9 w-full bg-muted rounded animate-pulse" />
      </div>
    </div>
  );
}

// =============================================================================
// PROJECT CARD LIST
// =============================================================================

interface ProjectCardListProps {
  id: string;
  name: string;
  imageUrl?: string;
  status: 'active' | 'archived' | 'completed';
  transformationCount: number;
  totalCost?: number;
  lastUpdated: string;
  address?: string;
  className?: string;
}

export function ProjectCardList({
  id,
  name,
  imageUrl,
  status,
  transformationCount,
  totalCost,
  lastUpdated,
  address,
  className,
}: ProjectCardListProps) {
  const statusStyles = {
    active: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    archived: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
    completed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  };

  return (
    <Link href={`/projects/${id}`}>
      <div
        className={cn(
          'flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/50',
          className
        )}
      >
        <div className="h-16 w-24 shrink-0 rounded-lg bg-muted overflow-hidden relative">
          {imageUrl ? (
            <Image src={imageUrl} alt={name} fill className="object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <FolderOpen className="h-6 w-6 text-muted-foreground/50" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-medium truncate">{name}</h3>
            <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium shrink-0', statusStyles[status])}>
              {status}
            </span>
          </div>
          {address && (
            <p className="text-sm text-muted-foreground truncate">{address}</p>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-6 text-sm text-muted-foreground shrink-0">
          <div className="text-center">
            <p className="font-medium text-foreground">{transformationCount}</p>
            <p className="text-xs">Transforms</p>
          </div>
          {totalCost !== undefined && totalCost > 0 && (
            <div className="text-center">
              <p className="font-medium text-foreground">{formatCurrency(totalCost, { compact: true })}</p>
              <p className="text-xs">Est. Cost</p>
            </div>
          )}
          <div className="text-center">
            <p className="font-medium text-foreground">{formatRelativeTime(lastUpdated)}</p>
            <p className="text-xs">Updated</p>
          </div>
        </div>

        <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
      </div>
    </Link>
  );
}
