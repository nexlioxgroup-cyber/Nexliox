import * as React from 'react';
import {
  CardProps,
  CardHeaderProps,
  CardBodyProps,
  CardFooterProps,
  CardImageProps,
} from './types';

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'elevated',
      padding = 'md',
      hoverable = false,
      clickable = false,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'rounded-lg transition-all duration-200';

    const variantClasses = {
      elevated: 'bg-white shadow-md hover:shadow-lg',
      outlined: 'bg-white border border-gray-200',
      filled: 'bg-gray-50 border border-gray-100',
      flat: 'bg-white',
    }[variant];

    const paddingClasses = {
      none: 'p-0',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
      xl: 'p-8',
    }[padding];

    const interactiveClasses = hoverable ? 'hover:shadow-xl hover:scale-[1.02]' : '';
    const cursorClass = clickable ? 'cursor-pointer' : '';

    return (
      <div
        ref={ref}
        className={`${baseClasses} ${variantClasses} ${paddingClasses} ${interactiveClasses} ${cursorClass} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = 'Card';

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  (
    {
      title,
      subtitle,
      action,
      avatar,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={`flex items-start justify-between gap-4 mb-4 ${className}`}
        {...props}
      >
        <div className="flex items-start gap-3 flex-1">
          {avatar && <div className="flex-shrink-0">{avatar}</div>}
          <div className="flex-1 min-w-0">
            {title && (
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
            )}
            {children}
          </div>
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    );
  }
);
CardHeader.displayName = 'CardHeader';

export const CardBody = React.forwardRef<HTMLDivElement, CardBodyProps>(
  ({ padding = 'none', className = '', children, ...props }, ref) => {
    const paddingClasses = {
      none: '',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
      xl: 'p-8',
    }[padding];

    return (
      <div ref={ref} className={`${paddingClasses} ${className}`} {...props}>
        {children}
      </div>
    );
  }
);
CardBody.displayName = 'CardBody';

export const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ actions, justify = 'end', className = '', children, ...props }, ref) => {
    const justifyClasses = {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
      between: 'justify-between',
    }[justify];

    return (
      <div
        ref={ref}
        className={`flex items-center gap-2 mt-4 pt-4 border-t border-gray-100 ${justifyClasses} ${className}`}
        {...props}
      >
        {actions || children}
      </div>
    );
  }
);
CardFooter.displayName = 'CardFooter';

export const CardImage = React.forwardRef<HTMLImageElement, CardImageProps>(
  (
    {
      aspectRatio = '16/9',
      objectFit = 'cover',
      className = '',
      alt = '',
      ...props
    },
    ref
  ) => {
    const aspectRatioClasses = {
      '16/9': 'aspect-video',
      '4/3': 'aspect-[4/3]',
      '1/1': 'aspect-square',
      auto: '',
    }[aspectRatio];

    const objectFitClasses = {
      cover: 'object-cover',
      contain: 'object-contain',
      fill: 'object-fill',
      none: 'object-none',
    }[objectFit];

    return (
      <div className={`overflow-hidden rounded-t-lg ${aspectRatioClasses}`}>
        <img
          ref={ref}
          alt={alt}
          className={`w-full h-full ${objectFitClasses} ${className}`}
          {...props}
        />
      </div>
    );
  }
);
CardImage.displayName = 'CardImage';
