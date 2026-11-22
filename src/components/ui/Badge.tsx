import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'green' | 'orange' | 'teal' | 'charcoal' | 'wave' | 'outline';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'green',
  size = 'md',
  children,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-heading font-semibold rounded-full';

  const variants = {
    green: 'bg-sapea-green-surface text-sapea-green-deep border border-sapea-green-light/40',
    orange: 'bg-sapea-orange-light text-sapea-orange-dark border border-sapea-orange/30',
    teal: 'bg-sapea-teal-light text-sapea-teal-dark border border-sapea-teal/30',
    charcoal: 'bg-sapea-cream-dim text-sapea-charcoal border border-sapea-charcoal-light/20',
    wave: 'bg-sapea-wave-bg text-sapea-wave-blue border border-sapea-wave-blue/30',
    outline: 'bg-transparent text-sapea-charcoal border border-sapea-charcoal-light/40',
  };

  const sizes = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)} {...props}>
      {children}
    </span>
  );
};
