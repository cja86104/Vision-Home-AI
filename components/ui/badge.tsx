import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive:
          'border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80',
        outline: 'text-foreground',
        success:
          'border-transparent bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
        warning:
          'border-transparent bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
        info:
          'border-transparent bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

// =============================================================================
// STATUS BADGE
// =============================================================================

type ProjectStatus = 'draft' | 'active' | 'completed' | 'archived' | string;

interface StatusBadgeProps {
  status: ProjectStatus;
  className?: string;
}

function StatusBadge({ status, className }: StatusBadgeProps) {
  const statusConfig: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    draft: { label: 'Draft', variant: 'secondary' },
    active: { label: 'Active', variant: 'info' },
    in_progress: { label: 'In Progress', variant: 'info' },
    completed: { label: 'Completed', variant: 'success' },
    archived: { label: 'Archived', variant: 'outline' },
    pending: { label: 'Pending', variant: 'warning' },
    processing: { label: 'Processing', variant: 'warning' },
    failed: { label: 'Failed', variant: 'destructive' },
  };

  const config = statusConfig[status] || { label: status, variant: 'secondary' };

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}

// =============================================================================
// COUNT BADGE (Notification count)
// =============================================================================

interface CountBadgeProps {
  count: number;
  max?: number;
  className?: string;
}

function CountBadge({ count, max = 99, className }: CountBadgeProps) {
  if (count <= 0) return null;

  const displayCount = count > max ? `${max}+` : count.toString();

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-destructive text-destructive-foreground',
        'min-w-[1.25rem] h-5 px-1.5 text-xs font-semibold',
        className
      )}
    >
      {displayCount}
    </span>
  );
}

// =============================================================================
// SUBSCRIPTION BADGE
// =============================================================================

interface SubscriptionBadgeProps {
  tier: 'pro' | 'business' | 'enterprise';
  size?: 'sm' | 'md';
  className?: string;
}

function SubscriptionBadge({ tier, size = 'md', className }: SubscriptionBadgeProps) {
  const tierConfig: Record<string, { label: string; className: string }> = {
    pro: {
      label: 'Pro',
      className: 'bg-primary/10 text-primary border-primary/20',
    },
    business: {
      label: 'Business',
      className: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
    },
    enterprise: {
      label: 'Enterprise',
      className: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800',
    },
  };

  const config = tierConfig[tier] || tierConfig.pro;
  const sizeClasses = size === 'sm' ? 'text-[10px] px-1.5 py-0' : 'text-xs px-2 py-0.5';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-medium',
        sizeClasses,
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}

export { Badge, badgeVariants, StatusBadge, CountBadge, SubscriptionBadge };
