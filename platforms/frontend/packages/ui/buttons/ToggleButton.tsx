import * as React from 'react';
import { ToggleButtonProps } from './types';

export const ToggleButton = React.forwardRef<HTMLButtonElement, ToggleButtonProps>(
  (
    {
      active = false,
      onChange,
      icon,
      activeIcon,
      children,
      className,
      variant = 'default',
      size = 'md',
      disabled = false,
      ...props
    },
    ref
  ) => {
    const [isActive, setIsActive] = React.useState(active);

    React.useEffect(() => {
      setIsActive(active);
    }, [active]);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!disabled) {
        const newActive = !isActive;
        setIsActive(newActive);
        onChange?.(newActive);
      }
      props.onClick?.(e as any);
    };

    const baseClasses = 'inline-flex items-center justify-center gap-2 font-medium rounded-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variantClasses = isActive
      ? {
          default: 'bg-gray-700 text-white hover:bg-gray-800 focus-visible:ring-gray-400',
          primary: 'bg-blue-700 text-white hover:bg-blue-800 focus-visible:ring-blue-500',
          secondary: 'bg-gray-700 text-white hover:bg-gray-800 focus-visible:ring-gray-500',
          success: 'bg-green-700 text-white hover:bg-green-800 focus-visible:ring-green-500',
          danger: 'bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-500',
          warning: 'bg-yellow-600 text-white hover:bg-yellow-700 focus-visible:ring-yellow-500',
          info: 'bg-cyan-700 text-white hover:bg-cyan-800 focus-visible:ring-cyan-500',
          outline: 'border-2 border-gray-700 bg-gray-700 text-white hover:bg-gray-800 focus-visible:ring-gray-400',
          ghost: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus-visible:ring-gray-400',
          link: 'bg-transparent text-blue-700 font-semibold focus-visible:ring-blue-500',
        }[variant]
      : {
          default: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus-visible:ring-gray-400',
          primary: 'bg-blue-100 text-blue-700 hover:bg-blue-200 focus-visible:ring-blue-500',
          secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus-visible:ring-gray-500',
          success: 'bg-green-100 text-green-700 hover:bg-green-200 focus-visible:ring-green-500',
          danger: 'bg-red-100 text-red-700 hover:bg-red-200 focus-visible:ring-red-500',
          warning: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 focus-visible:ring-yellow-500',
          info: 'bg-cyan-100 text-cyan-700 hover:bg-cyan-200 focus-visible:ring-cyan-500',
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

    const displayIcon = isActive && activeIcon ? activeIcon : icon;

    return (
      <button
        ref={ref}
        onClick={handleClick}
        disabled={disabled}
        className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className || ''}`}
        aria-pressed={isActive}
        {...props}
      >
        {displayIcon && <span>{displayIcon}</span>}
        {children}
      </button>
    );
  }
);

ToggleButton.displayName = 'ToggleButton';
