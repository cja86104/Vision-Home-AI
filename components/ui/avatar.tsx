'use client';

import * as React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';

import { cn } from '@/lib/utils';

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full',
      className
    )}
    {...props}
  />
));
Avatar.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn('aspect-square h-full w-full', className)}
    {...props}
  />
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      'flex h-full w-full items-center justify-center rounded-full bg-muted',
      className
    )}
    {...props}
  />
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

// =============================================================================
<<<<<<< HEAD
// USER AVATAR (Convenience component)
// =============================================================================

interface UserAvatarProps {
  user: {
=======
// USER AVATAR COMPONENT
// =============================================================================

interface UserAvatarProps {
  user?: {
>>>>>>> dccf8fb320fb92697c12741ac812120be860cfb8
    name?: string | null;
    email?: string | null;
    avatarUrl?: string | null;
  };
<<<<<<< HEAD
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

function UserAvatar({ user, size = 'md', className }: UserAvatarProps) {
  const sizeClasses = {
    xs: 'h-6 w-6 text-xs',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
  };

  const getInitials = () => {
    if (user.name) {
      return user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return 'U';
  };

  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name || 'User'} />}
      <AvatarFallback className={sizeClasses[size]}>
        {getInitials()}
=======
  src?: string | null;
  fallback?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

function UserAvatar({ user, src, fallback, className, size = 'md' }: UserAvatarProps) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  const avatarSrc = src || user?.avatarUrl;
  const name = fallback || user?.name || user?.email || '?';
  
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      {avatarSrc && <AvatarImage src={avatarSrc} alt={name} />}
      <AvatarFallback className="bg-primary/10 text-primary font-medium">
        {initials}
>>>>>>> dccf8fb320fb92697c12741ac812120be860cfb8
      </AvatarFallback>
    </Avatar>
  );
}

export { Avatar, AvatarImage, AvatarFallback, UserAvatar };
