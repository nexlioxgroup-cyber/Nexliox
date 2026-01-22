import * as React from 'react';
import { SplitButtonProps } from './types';

export const SplitButton = React.forwardRef<HTMLDivElement, SplitButtonProps>(
  (
    {
      label,
      options,
      onPrimaryClick,
      variant = 'primary',
      size = 'md',
      disabled = false,
      className,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const dropdownRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const baseClasses = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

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

    const handlePrimaryClick = () => {
      if (!disabled) {
        onPrimaryClick();
      }
    };

    const handleDropdownToggle = () => {
      if (!disabled) {
        setIsOpen(!isOpen);
      }
    };

    return (
      <div ref={ref} className={`relative inline-flex ${className || ''}`}>
        <button
          onClick={handlePrimaryClick}
          disabled={disabled}
          className={`${baseClasses} ${variantClasses} ${sizeClasses} rounded-l-md border-r border-white/20`}
          {...props}
        >
          {label}
        </button>
        <button
          onClick={handleDropdownToggle}
          disabled={disabled}
          className={`${baseClasses} ${variantClasses} px-2 rounded-r-md`}
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {isOpen && (
          <div
            ref={dropdownRef}
            className="absolute top-full mt-1 right-0 min-w-full bg-white border border-gray-200 rounded-md shadow-lg z-50 py-1"
          >
            {options.map((option, index) => (
              <button
                key={index}
                onClick={() => {
                  if (!option.disabled) {
                    option.onClick();
                    setIsOpen(false);
                  }
                }}
                disabled={option.disabled}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {option.icon && <span>{option.icon}</span>}
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
);

SplitButton.displayName = 'SplitButton';
