import * as React from 'react';

export interface BaseButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'outline' | 'ghost' | 'link';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
}

export interface IconButtonProps extends BaseButtonProps {
  icon: React.ReactNode;
  'aria-label': string;
  circular?: boolean;
}

export interface FloatingActionButtonProps extends BaseButtonProps {
  icon: React.ReactNode;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  extended?: boolean;
  label?: string;
}

export interface ButtonGroupProps {
  children: React.ReactNode;
  orientation?: 'horizontal' | 'vertical';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'primary' | 'secondary' | 'outline';
  fullWidth?: boolean;
  className?: string;
}

export interface SplitButtonProps extends BaseButtonProps {
  label: string;
  options: Array<{
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
    disabled?: boolean;
  }>;
  onPrimaryClick: () => void;
}

export interface ToggleButtonProps extends Omit<BaseButtonProps, 'onClick'> {
  active?: boolean;
  onChange?: (active: boolean) => void;
  icon?: React.ReactNode;
  activeIcon?: React.ReactNode;
}

export interface LoadingButtonProps extends BaseButtonProps {
  loading?: boolean;
  loadingText?: string;
  loadingPosition?: 'start' | 'end' | 'center';
  spinnerSize?: 'sm' | 'md' | 'lg';
}
