/**
 * Real-Time Multi-Device CRM Lead Management
 * Button.tsx - Reusable Button Component with Variants & Spinners
 */

import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost' | 'success';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  let baseStyle = 'inline-flex items-center justify-center font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none';

  let sizeStyle = 'text-sm px-4 py-2 gap-2';
  if (size === 'xs') sizeStyle = 'text-xs px-2.5 py-1 gap-1.5 rounded-md';
  if (size === 'sm') sizeStyle = 'text-xs px-3 py-1.5 gap-1.5';
  if (size === 'lg') sizeStyle = 'text-base px-6 py-3 gap-2.5 rounded-xl';

  let variantStyle = 'bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500 shadow-sm';
  if (variant === 'secondary') {
    variantStyle = 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 focus:ring-slate-400';
  } else if (variant === 'outline') {
    variantStyle = 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 focus:ring-slate-400';
  } else if (variant === 'danger') {
    variantStyle = 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-sm';
  } else if (variant === 'success') {
    variantStyle = 'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500 shadow-sm';
  } else if (variant === 'ghost') {
    variantStyle = 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 focus:ring-slate-400';
  }

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyle} ${sizeStyle} ${variantStyle} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current shrink-0" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
};
