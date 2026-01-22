import * as React from 'react';

export interface SkeletonProps {
  className?: string;
  animation?: 'pulse' | 'wave' | 'none';
  width?: string | number;
  height?: string | number;
  variant?: 'rectangular' | 'circular' | 'text';
}

const Skeleton = ({
  className = '',
  animation = 'pulse',
  width,
  height,
  variant = 'rectangular',
}: SkeletonProps) => {
  const animationClasses = {
    pulse: 'animate-pulse',
    wave: 'animate-wave',
    none: '',
  };

  const variantClasses = {
    rectangular: 'rounded-md',
    circular: 'rounded-full',
    text: 'rounded-md h-4',
  };

  const style = {
    width: width ? (typeof width === 'number' ? `${width}px` : width) : undefined,
    height: height ? (typeof height === 'number' ? `${height}px` : height) : undefined,
  };

  return (
    <div
      className={`bg-gray-200 ${animationClasses[animation]} ${variantClasses[variant]} ${className}`}
      style={style}
      aria-busy="true"
      aria-label="Loading..."
    />
  );
};

export { Skeleton };