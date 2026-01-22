import * as React from 'react';
import { FloatingActionButtonProps } from './types';

export const FloatingActionButton = React.forwardRef<
  HTMLButtonElement,
  FloatingActionButtonProps
>(
  (
    {
      icon,
      label,
      className,
      variant = 'primary',
      size = 'lg',
      position = 'bottom-right',
      extended = false,
      disabled = false,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'fixed inline-flex items-center justify-center gap-2 font-medium rounded-full shadow-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl z-50';

    const variantClasses = {
      default: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus-visible:ring-gray-400',
      primary: 'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-500',
      secondary: 'bg-gray-600 text-white hover:bg-gray-700 focus-visible:ring-gray-500',
      success: 'bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-500',
      danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500',
      warning: 'bg-yellow-500 text-white hover:bg-yellow-600 focus-visible:ring-yellow-500',
      info: 'bg-cyan-600 text-white hover:bg-cyan-700 focus-visible:ring-cyan-500',
      outline: 'border-2 border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus-visible:ring-gray-400',
      ghost: 'bg-gray-900/80 text-white hover:bg-gray-900/90 focus-visible:ring-gray-400',
      link: 'bg-transparent text-blue-600 hover:text-blue-700 focus-visible:ring-blue-500',
    }[variant];

    const sizeClasses = extended
      ? {
          xs: 'h-10 px-4 text-xs',
          sm: 'h-12 px-5 text-sm',
          md: 'h-14 px-6 text-base',
          lg: 'h-16 px-7 text-lg',
          xl: 'h-18 px-8 text-xl',
        }[size]
      : {
          xs: 'h-10 w-10 text-xs',
          sm: 'h-12 w-12 text-sm',
          md: 'h-14 w-14 text-base',
          lg: 'h-16 w-16 text-lg',
          xl: 'h-18 w-18 text-xl',
        }[size];

    const positionClasses = {
      'bottom-right': 'bottom-6 right-6',
      'bottom-left': 'bottom-6 left-6',
      'top-right': 'top-6 right-6',
      'top-left': 'top-6 left-6',
    }[position];

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${variantClasses} ${sizeClasses} ${positionClasses} ${className || ''}`}
        disabled={disabled}
        aria-label={label || 'Floating action button'}
        {...props}
      >
        {icon}
        {extended && label && <span>{label}</span>}
      </button>
    );
  }
);

FloatingActionButton.displayName = 'FloatingActionButton';
