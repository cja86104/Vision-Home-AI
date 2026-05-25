'use client';

import {
  ActivityWithActor,
  getActionIcon,
  getActionLabel,
  getCategoryColor,
  getCategoryLabel,
  formatResourceType,
} from '@/types/activity';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Bot,
  Zap,
  Code,
  User,
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { cn } from '@/lib/utils';

// ============================================================================
// Activity Item Props
// ============================================================================

interface ActivityItemProps {
  activity: ActivityWithActor;
  showCategory?: boolean;
  showTimestamp?: boolean;
  variant?: 'default' | 'compact' | 'detailed';
  className?: string;
}

// ============================================================================
// Activity Item Component
// ============================================================================

export function ActivityItem({
  activity,
  showCategory = true,
  showTimestamp = true,
  variant = 'default',
  className,
}: ActivityItemProps) {
  const getActorIcon = () => {
    switch (activity.actor_type) {
      case 'system':
        return <Bot className="h-4 w-4" />;
      case 'api':
        return <Code className="h-4 w-4" />;
      case 'automation':
        return <Zap className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getActorName = () => {
    if (activity.actor_type !== 'user') {
      return activity.actor_type.charAt(0).toUpperCase() + activity.actor_type.slice(1);
    }
    return activity.actor?.full_name || activity.actor?.email || 'Unknown User';
  };

  const getActorInitials = () => {
    const name = getActorName();
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (variant === 'compact') {
    return (
      <div className={cn('flex items-center gap-2 py-2 text-sm', className)}>
        <span className="text-lg">{getActionIcon(activity.action)}</span>
        <span className="text-muted-foreground">{getActorName()}</span>
        <span>{getActionLabel(activity.action).toLowerCase()}</span>
        {activity.resource_name && (
          <span className="font-medium truncate">{activity.resource_name}</span>
        )}
        {showTimestamp && (
          <span className="text-muted-foreground ml-auto shrink-0">
            {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className={cn('p-4 rounded-lg border bg-card', className)}>
        <div className="flex items-start gap-4">
          {/* Actor Avatar */}
          <Avatar className="h-10 w-10">
            {activity.actor?.avatar_url ? (
              <AvatarImage src={activity.actor.avatar_url} alt={getActorName()} />
            ) : null}
            <AvatarFallback
              className={cn(
                activity.actor_type !== 'user' && 'bg-primary/10 text-primary'
              )}
            >
              {activity.actor_type !== 'user' ? getActorIcon() : getActorInitials()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium">{getActorName()}</span>
              <span className="text-muted-foreground">
                {getActionLabel(activity.action).toLowerCase()}
              </span>
              {activity.resource_name && (
                <span className="font-medium">{activity.resource_name}</span>
              )}
            </div>

            {/* Description */}
            {activity.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {activity.description}
              </p>
            )}

            {/* Metadata */}
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              {showCategory && (
                <Badge
                  variant="secondary"
                  className={cn('text-[10px]', getCategoryColor(activity.category))}
                >
                  {getCategoryLabel(activity.category)}
                </Badge>
              )}
              <span>{formatResourceType(activity.resource_type)}</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-help">
                      {formatDistanceToNow(new Date(activity.created_at), {
                        addSuffix: true,
                      })}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    {format(new Date(activity.created_at), 'PPpp')}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            {/* Changes */}
            {activity.changes && Object.keys(activity.changes).length > 0 && (
              <div className="mt-3 p-2 rounded bg-muted/50 text-xs">
                <span className="text-muted-foreground font-medium">Changes:</span>
                <ul className="mt-1 space-y-1">
                  {Object.entries(activity.changes).map(([field, change]) => (
                    <li key={field} className="flex items-center gap-2">
                      <span className="text-muted-foreground">{field}:</span>
                      <span className="line-through text-red-500/70">
                        {String(change.old || 'none')}
                      </span>
                      <span>→</span>
                      <span className="text-green-500">{String(change.new || 'none')}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div className={cn('flex items-start gap-3 py-3', className)}>
      {/* Action Icon */}
      <div
        className={cn(
          'flex items-center justify-center h-8 w-8 rounded-full shrink-0',
          'bg-muted text-muted-foreground'
        )}
      >
        <span className="text-base">{getActionIcon(activity.action)}</span>
      </div>

      <div className="flex-1 min-w-0">
        {/* Main Content */}
        <div className="flex items-center gap-1 flex-wrap text-sm">
          <span className="font-medium">{getActorName()}</span>
          <span className="text-muted-foreground">
            {getActionLabel(activity.action).toLowerCase()}
          </span>
          {activity.resource_type && (
            <span className="text-muted-foreground">
              {formatResourceType(activity.resource_type).toLowerCase()}
            </span>
          )}
          {activity.resource_name && (
            <span className="font-medium truncate">{activity.resource_name}</span>
          )}
        </div>

        {/* Description */}
        {activity.description && (
          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
            {activity.description}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center gap-2 mt-1">
          {showCategory && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {getCategoryLabel(activity.category)}
            </Badge>
          )}
          {showTimestamp && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="text-xs text-muted-foreground cursor-help">
                    {formatDistanceToNow(new Date(activity.created_at), {
                      addSuffix: true,
                    })}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {format(new Date(activity.created_at), 'PPpp')}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Activity Icon Component (standalone)
// ============================================================================

interface ActivityIconProps {
  action: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ActivityIcon({ action, size = 'md', className }: ActivityIconProps) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
  };

  return (
    <span className={cn(sizeClasses[size], className)}>
      {getActionIcon(action)}
    </span>
  );
}
