import * as React from 'react';
import { LoadingButtonProps } from './types';

export const LoadingButton = React.forwardRef<HTMLButtonElement, LoadingButtonProps>(
  (
    {
      loading = false,
      loadingText,
      loadingPosition = 'center',
      spinnerSize = 'md',
      children,
      className,
      variant = 'primary',
      size = 'md',
      disabled = false,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'inline-flex items-center justify-center gap-2 font-medium rounded-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variantClasses = {
      default: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus-visible:ring-gray-400',
      primary: 'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-500',
      secondary: 'bg-gray-600 text-white hover:bg-gray-700 focus-visible:ring-gray-500',
      success: 'bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-500',
      danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500',
      warning: 'bg-yellow-500 text-white hover:bg-yellow-600 focus-visible:ring-yellow-500',
      info: 'bg-cyan-600 text-white hover:bg-cyan-700 focus-visible:ring-cyan-500',
      outline: 'border-2 border-gray-300 bg-transparent text-gray-700 hover:bg-gray-50 focus-visible:ring-gray-400',
      ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 focus-visible:ring-gray-400',
      link: 'bg-transparent text-blue-600 hover:text-blue-700 focus-visible:ring-blue-500',
    }[variant];

    const sizeClasses = {
      xs: 'h-7 px-2 text-xs',
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-base',
      lg: 'h-12 px-6 text-lg',
      xl: 'h-14 px-8 text-xl',
    }[size];

    const spinnerSizeClasses = {
      sm: 'w-3 h-3',
      md: 'w-4 h-4',
      lg: 'w-5 h-5',
    }[spinnerSize];

    const Spinner = () => (
      <svg
        className={`animate-spin ${spinnerSizeClasses}`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    );

    const renderContent = () => {
      if (!loading) {
        return children;
      }

      const text = loadingText || children;

      switch (loadingPosition) {
        case 'start':
          return (
            <>
              <Spinner />
              {text}
            </>
          );
        case 'end':
          return (
            <>
              {text}
              <Spinner />
            </>
          );
        case 'center':
        default:
          return loadingText ? (
            <>
              <Spinner />
              {loadingText}
            </>
          ) : (
            <Spinner />
          );
      }
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className || ''}`}
        {...props}
      >
        {renderContent()}
      </button>
    );
  }
);

LoadingButton.displayName = 'LoadingButton';
