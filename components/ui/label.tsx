'use client';

import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// =============================================================================
// LABEL VARIANTS
// =============================================================================

const labelVariants = cva(
  'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
  {
    variants: {
      variant: {
        default: 'text-foreground',
        muted: 'text-muted-foreground',
        error: 'text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// =============================================================================
// LABEL COMPONENT
// =============================================================================

export interface LabelProps
  extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>,
    VariantProps<typeof labelVariants> {
  /**
   * Whether the field is required
   * Shows a red asterisk after the label
   */
  required?: boolean;
  
  /**
   * Optional helper text to show below the label
   */
  hint?: string;
}

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  LabelProps
>(({ className, variant, required, hint, children, ...props }, ref) => (
  <div className="space-y-1">
    <LabelPrimitive.Root
      ref={ref}
      className={cn(labelVariants({ variant }), className)}
      {...props}
    >
      {children}
      {required && (
        <span className="ml-1 text-destructive" aria-hidden="true">
          *
        </span>
      )}
    </LabelPrimitive.Root>
    {hint && (
      <p className="text-xs text-muted-foreground">{hint}</p>
    )}
  </div>
));

Label.displayName = LabelPrimitive.Root.displayName;

// =============================================================================
// FORM FIELD WRAPPER
// =============================================================================

interface FormFieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

const FormField = ({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
  className,
}: FormFieldProps) => (
  <div className={cn('space-y-2', className)}>
    <Label
      htmlFor={htmlFor}
      required={required}
      variant={error ? 'error' : 'default'}
    >
      {label}
    </Label>
    {hint && !error && (
      <p className="text-xs text-muted-foreground">{hint}</p>
    )}
    {children}
    {error && (
      <p className="text-sm text-destructive" role="alert">
        {error}
      </p>
    )}
  </div>
);

// =============================================================================
// EXPORTS
// =============================================================================

export { Label, FormField, labelVariants };
