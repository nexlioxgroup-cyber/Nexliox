import * as React from 'react';

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  onChange?: (checked: boolean) => void;
  error?: boolean;
  helperText?: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, onChange, error, helperText, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (onChange) {
        onChange(e.target.checked);
      }
      // Call the original onChange if it exists in props
      if (props.onChange) {
        (props.onChange as React.ChangeEventHandler<HTMLInputElement>)?.(e);
      }
    };

    return (
      <div className="flex items-start space-x-2">
        <div className="flex items-center h-5">
          <input
            type="checkbox"
            className={`h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 ${
              error ? 'border-red-500' : ''
            } ${className || ''}`}
            ref={ref}
            onChange={handleChange}
            {...props}
          />
        </div>
        {label && (
          <div className="text-sm">
            <label 
              className={`font-medium ${error ? 'text-red-700' : 'text-gray-700'}`}
            >
              {label}
            </label>
            {helperText && (
              <p className={`text-xs ${error ? 'text-red-500' : 'text-gray-500'}`}>
                {helperText}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);
Checkbox.displayName = 'Checkbox';

export { Checkbox };