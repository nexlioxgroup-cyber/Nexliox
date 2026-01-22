import * as React from 'react';

export interface ProgressProps {
  value: number;
  max?: number;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  className?: string;
}

const Progress = ({ 
  value, 
  max = 100, 
  color = 'primary', 
  size = 'md', 
  showValue = false, 
  className 
}: ProgressProps) => {
  const colorClasses = {
    primary: 'bg-blue-500',
    secondary: 'bg-gray-500',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    error: 'bg-red-500',
  };

  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={`w-full bg-gray-200 rounded-full overflow-hidden ${className || ''}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div
        className={`transition-all duration-300 ease-in-out rounded-full ${colorClasses[color]} ${sizeClasses[size]}`}
        style={{ width: `${percentage}%` }}
      >
        {showValue && (
          <span className="sr-only">{`${Math.round(percentage)}%`}</span>
        )}
      </div>
      {showValue && (
        <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-gray-700">
          {`${Math.round(percentage)}%`}
        </span>
      )}
    </div>
  );
};

export { Progress };