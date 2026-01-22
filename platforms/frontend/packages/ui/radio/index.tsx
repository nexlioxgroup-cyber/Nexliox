import * as React from 'react';

export interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface RadioGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  name?: string;
  error?: boolean;
  helperText?: string;
}

const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, options, value, onChange, name, error, helperText, ...props }, ref) => {
    const handleChange = (optionValue: string) => {
      if (onChange) {
        onChange(optionValue);
      }
    };

    return (
      <div className={`space-y-2 ${className || ''}`} ref={ref} {...props}>
        {options.map((option) => (
          <div key={option.value} className="flex items-center">
            <input
              type="radio"
              id={`${name}-${option.value}`}
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => handleChange(option.value)}
              disabled={option.disabled}
              className={`h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500 ${
                error ? 'border-red-500' : ''
              }`}
            />
            <label
              htmlFor={`${name}-${option.value}`}
              className={`ml-2 block text-sm font-medium ${
                option.disabled ? 'text-gray-400' : error ? 'text-red-700' : 'text-gray-700'
              }`}
            >
              {option.label}
            </label>
          </div>
        ))}
        {helperText && (
          <p className={`text-xs mt-1 ${error ? 'text-red-500' : 'text-gray-500'}`}>
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
RadioGroup.displayName = 'RadioGroup';

export { RadioGroup };