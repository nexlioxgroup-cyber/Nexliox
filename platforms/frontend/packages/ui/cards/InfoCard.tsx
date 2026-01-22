import * as React from 'react';
import { InfoCardProps } from './types';

export const InfoCard = React.forwardRef<HTMLDivElement, InfoCardProps>(
  (
    {
      icon,
      title,
      description,
      value,
      trend,
      variant = 'elevated',
      className,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'rounded-lg p-6 transition-all duration-200';

    const variantClasses = {
      elevated: 'bg-white shadow-md hover:shadow-lg',
      outlined: 'bg-white border border-gray-200',
      filled: 'bg-gray-50 border border-gray-100',
      flat: 'bg-white',
    }[variant];

    return (
      <div
        ref={ref}
        className={`${baseClasses} ${variantClasses} ${className || ''}`}
        {...props}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {icon && (
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                  {icon}
                </div>
              )}
              <h3 className="text-sm font-medium text-gray-600">{title}</h3>
            </div>
            {value !== undefined && (
              <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
            )}
            {description && (
              <p className="text-sm text-gray-500">{description}</p>
            )}
          </div>
          {trend && (
            <div
              className={`flex items-center gap-1 text-sm font-medium ${
                trend.isPositive ? 'text-green-600' : 'text-red-600'
              }`}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {trend.isPositive ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 10l7-7m0 0l7 7m-7-7v18"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                  />
                )}
              </svg>
              <span>{Math.abs(trend.value)}%</span>
            </div>
          )}
        </div>
      </div>
    );
  }
);

InfoCard.displayName = 'InfoCard';
