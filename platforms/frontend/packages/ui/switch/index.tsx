import * as React from 'react';

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  onChange?: (checked: boolean) => void;
  checked?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
}

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, label, onChange, checked, disabled, error, helperText, ...props }, ref) => {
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
      <div className="flex items-center justify-between">
        {label && (
          <span className={`text-sm font-medium ${error ? 'text-red-700' : 'text-gray-700'}`}>
            {label}
          </span>
        )}
        <div className="flex items-center">
          <button
            type="button"
            role="switch"
            aria-checked={!!checked}
            disabled={disabled}
            onClick={() => {
              if (!disabled && onChange) {
                onChange(!checked);
              }
            }}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
              checked ? 'bg-blue-600' : 'bg-gray-200'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className || ''}`}
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                checked ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
          <input
            type="checkbox"
            className="sr-only"
            checked={checked}
            onChange={handleChange}
            disabled={disabled}
            ref={ref}
            {...props}
          />
        </div>
        {helperText && (
          <p className={`text-xs ml-2 ${error ? 'text-red-500' : 'text-gray-500'}`}>
            {helperText}
          </p>
        )}
      </div>
    );
  }
);
Switch.displayName = 'Switch';

export { Switch };