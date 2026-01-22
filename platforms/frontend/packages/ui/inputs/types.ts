import * as React from 'react';

export interface BaseInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export interface TextInputProps
  extends BaseInputProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export interface TextAreaProps
  extends BaseInputProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  rows?: number;
  resize?: boolean;
}

export interface NumberInputProps extends TextInputProps {
  min?: number;
  max?: number;
  step?: number;
}

export interface EmailInputProps extends TextInputProps {}

export interface PasswordInputProps extends TextInputProps {
  showPasswordToggle?: boolean;
}

export interface SearchInputProps extends TextInputProps {
  onClear?: () => void;
  showClearButton?: boolean;
}

export interface FileInputProps extends BaseInputProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  onFileSelect?: (files: FileList | null) => void;
}

export interface DateInputProps
  extends BaseInputProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  min?: string;
  max?: string;
}

export interface SelectInputProps
  extends BaseInputProps,
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  placeholder?: string;
}

export interface CheckboxInputProps
  extends Omit<BaseInputProps, 'size'>,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  indeterminate?: boolean;
}

export interface RadioInputProps
  extends Omit<BaseInputProps, 'size'>,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {}

export interface SwitchInputProps
  extends Omit<BaseInputProps, 'size'>,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  size?: 'sm' | 'md' | 'lg';
}
