import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'teal' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  children,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-heading font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 rounded-sapea focus:outline-none focus:ring-2 focus:ring-offset-2';

  const variants = {
    primary:
      'bg-sapea-green-primary hover:bg-sapea-green-deep text-white shadow-sm focus:ring-sapea-green-primary',
    secondary:
      'bg-sapea-orange hover:bg-sapea-orange-container text-white shadow-sm focus:ring-sapea-orange',
    teal:
      'bg-sapea-teal hover:bg-sapea-teal-dark text-white shadow-sm focus:ring-sapea-teal',
    outline:
      'border-2 border-sapea-charcoal-light/30 bg-transparent hover:bg-white text-sapea-charcoal focus:ring-sapea-green-primary',
    ghost:
      'bg-transparent hover:bg-sapea-cream-dim text-sapea-charcoal focus:ring-sapea-green-primary',
    danger:
      'bg-red-600 hover:bg-red-700 text-white shadow-sm focus:ring-red-600',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 min-h-[36px]',
    md: 'text-sm px-4 py-2.5 min-h-[44px]', // 44px min touch target
    lg: 'text-base px-6 py-3.5 min-h-[50px]',
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Chargement...</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
};
