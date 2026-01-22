import * as React from 'react';
import { ButtonGroupProps } from './types';

export const ButtonGroup: React.FC<ButtonGroupProps> = ({
  children,
  orientation = 'horizontal',
  size = 'md',
  variant = 'default',
  fullWidth = false,
  className,
}) => {
  const baseClasses = 'inline-flex';

  const orientationClasses = {
    horizontal: 'flex-row',
    vertical: 'flex-col',
  }[orientation];

  const widthClass = fullWidth ? 'w-full' : '';

  // Apply consistent styles to all button children
  const styledChildren = React.Children.map(children, (child, index) => {
    if (!React.isValidElement(child)) return child;

    const isFirst = index === 0;
    const isLast = index === React.Children.count(children) - 1;

    let roundedClasses = '';
    if (orientation === 'horizontal') {
      if (isFirst) roundedClasses = 'rounded-r-none';
      else if (isLast) roundedClasses = 'rounded-l-none';
      else roundedClasses = 'rounded-none';
    } else {
      if (isFirst) roundedClasses = 'rounded-b-none';
      else if (isLast) roundedClasses = 'rounded-t-none';
      else roundedClasses = 'rounded-none';
    }

    const borderClasses =
      orientation === 'horizontal' && !isFirst
        ? 'border-l-0'
        : orientation === 'vertical' && !isFirst
        ? 'border-t-0'
        : '';

    return React.cloneElement(child as React.ReactElement<any>, {
      className: `${(child.props as any).className || ''} ${roundedClasses} ${borderClasses}`,
      size: (child.props as any).size || size,
      variant: (child.props as any).variant || variant,
    });
  });

  return (
    <div
      className={`${baseClasses} ${orientationClasses} ${widthClass} ${className || ''}`}
      role="group"
    >
      {styledChildren}
    </div>
  );
};

ButtonGroup.displayName = 'ButtonGroup';
