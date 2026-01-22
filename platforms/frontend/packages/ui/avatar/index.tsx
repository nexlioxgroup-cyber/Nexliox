import * as React from 'react';

export interface AvatarProps {
  src?: string;
  alt?: string;
  fallback?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  className?: string;
}

const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  ({ src, alt, fallback, size = 'md', shape = 'circle', className, ...props }: AvatarProps & { ref?: React.Ref<HTMLSpanElement> }, ref) => {
    const sizeClasses: Record<'sm' | 'md' | 'lg' | 'xl', string> = {
      sm: 'h-8 w-8 text-xs',
      md: 'h-10 w-10 text-sm',
      lg: 'h-12 w-12 text-base',
      xl: 'h-16 w-16 text-lg',
    };

    const shapeClasses: Record<'circle' | 'square', string> = {
      circle: 'rounded-full',
      square: 'rounded-md',
    };

    return (
      <span
        className={`inline-flex items-center justify-center overflow-hidden font-medium ${shapeClasses[shape as 'circle' | 'square']} ${sizeClasses[size as 'sm' | 'md' | 'lg' | 'xl']} ${className || ''}`}
        ref={ref}
        {...props}
      >
        {src ? (
          <img
            src={src}
            alt={alt}
            className={`h-full w-full object-cover ${shapeClasses[shape]}`}
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-gray-200 text-gray-700">
            {fallback || (alt ? alt.charAt(0).toUpperCase() : '?')}
          </span>
        )}
      </span>
    );
  }
);
Avatar.displayName = 'Avatar';

export { Avatar };