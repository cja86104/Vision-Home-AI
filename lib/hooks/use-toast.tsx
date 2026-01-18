'use client';

import * as React from 'react';

// =============================================================================
// TYPES
// =============================================================================

interface ToastOptions {
  title: string;
  description?: string;
  duration?: number;
  variant?: 'default' | 'destructive' | 'success';
}

interface Toast extends ToastOptions {
  id: string;
  open: boolean;
}

interface ToastContextValue {
  toasts: Toast[];
  addToast: (options: ToastOptions) => void;
  removeToast: (id: string) => void;
  updateToast: (id: string, options: Partial<ToastOptions>) => void;
}

// =============================================================================
// CONTEXT
// =============================================================================

const ToastContext = React.createContext<ToastContextValue | null>(null);

// =============================================================================
// PROVIDER
// =============================================================================

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const addToast = React.useCallback((options: ToastOptions) => {
    const id = Math.random().toString(36).substring(2, 9);
    const duration = options.duration ?? 5000;

    setToasts((prev) => [...prev, { ...options, id, open: true }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) =>
          prev.map((t) => (t.id === id ? { ...t, open: false } : t))
        );
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 300);
      }, duration);
    }
  }, []);

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, open: false } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 300);
  }, []);

  const updateToast = React.useCallback((id: string, options: Partial<ToastOptions>) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...options } : t))
    );
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, updateToast }}>
      {children}
    </ToastContext.Provider>
  );
}

// =============================================================================
// HOOK
// =============================================================================

export function useToast() {
  const context = React.useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }

  return context;
}

// =============================================================================
// STANDALONE TOAST OBJECT
// =============================================================================

// For use outside of React components
let toastFn: ((options: ToastOptions) => void) | null = null;

export function setToastFunction(fn: ((options: ToastOptions) => void) | null) {
  toastFn = fn;
}

export const toast = {
  show: (options: ToastOptions) => {
    if (toastFn) {
      toastFn(options);
    } else {
      console.warn('Toast function not initialized');
    }
  },
  success: (options: Omit<ToastOptions, 'variant'>) => {
    toast.show({ ...options, variant: 'success' });
  },
  error: (options: Omit<ToastOptions, 'variant'>) => {
    toast.show({ ...options, variant: 'destructive' });
  },
  warning: (options: Omit<ToastOptions, 'variant'>) => {
    toast.show({ ...options, variant: 'default' });
  },
};

// =============================================================================
// TOAST INITIALIZER COMPONENT
// =============================================================================

export function ToastInitializer() {
  const { addToast } = useToast();

  React.useEffect(() => {
    setToastFunction(addToast);
    return () => {
      setToastFunction(null);
    };
  }, [addToast]);

  return null;
}
