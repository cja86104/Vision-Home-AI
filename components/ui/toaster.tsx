'use client';

import * as React from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useToast, ToastProvider, ToastInitializer } from '@/lib/hooks/use-toast';
import { cn } from '@/lib/utils';

// =============================================================================
// TOAST ITEM
// =============================================================================

interface ToastItemProps {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
  open: boolean;
  onClose: () => void;
}

function ToastItem({ id: _id, title, description, variant = 'default', open, onClose }: ToastItemProps) {
  const Icon = variant === 'success' 
    ? CheckCircle 
    : variant === 'destructive' 
    ? AlertCircle 
    : Info;

  return (
    <div
      className={cn(
        'pointer-events-auto relative flex w-full items-start gap-3 rounded-lg border p-4 shadow-lg transition-all',
        open 
          ? 'animate-in slide-in-from-top-full fade-in-0' 
          : 'animate-out slide-out-to-right-full fade-out-0',
        variant === 'destructive' && 'border-destructive bg-destructive text-destructive-foreground',
        variant === 'success' && 'border-green-500 bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-100',
        variant === 'default' && 'border-border bg-background text-foreground'
      )}
    >
      <Icon className={cn(
        'h-5 w-5 shrink-0',
        variant === 'success' && 'text-green-600 dark:text-green-400',
        variant === 'destructive' && 'text-destructive-foreground',
        variant === 'default' && 'text-muted-foreground'
      )} />
      
      <div className="flex-1 space-y-1">
        <p className="text-sm font-semibold">{title}</p>
        {description && (
          <p className={cn(
            'text-sm',
            variant === 'default' && 'text-muted-foreground'
          )}>
            {description}
          </p>
        )}
      </div>

      <button
        onClick={onClose}
        className={cn(
          'shrink-0 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100',
          variant === 'default' && 'hover:bg-muted'
        )}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

// =============================================================================
// TOAST VIEWPORT
// =============================================================================

function ToastViewport() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse gap-2 p-4 sm:flex-col sm:max-w-[420px]">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          {...toast}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
}

// =============================================================================
// TOASTER (WRAPPER)
// =============================================================================

export function Toaster({ children }: { children?: React.ReactNode }) {
  return (
    <ToastProvider>
      <ToastInitializer />
      {children}
      <ToastViewport />
    </ToastProvider>
  );
}

// Re-export for convenience
export { useToast, toast } from '@/lib/hooks/use-toast';
