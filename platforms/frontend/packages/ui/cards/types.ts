import * as React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'elevated' | 'outlined' | 'filled' | 'flat';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  hoverable?: boolean;
  clickable?: boolean;
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  avatar?: React.ReactNode;
}

export interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  actions?: React.ReactNode;
  justify?: 'start' | 'center' | 'end' | 'between';
}

export interface CardImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  aspectRatio?: '16/9' | '4/3' | '1/1' | 'auto';
  objectFit?: 'cover' | 'contain' | 'fill' | 'none';
}

export interface InfoCardProps extends CardProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  value?: string | number;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export interface MediaCardProps extends CardProps {
  image: string;
  imageAlt?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}

export interface PricingCardProps extends CardProps {
  title: string;
  price: string | number;
  period?: string;
  features: Array<string | { text: string; included: boolean }>;
  highlighted?: boolean;
  badge?: string;
  actionButton?: React.ReactNode;
}

export interface ProfileCardProps extends CardProps {
  avatar: string;
  name: string;
  subtitle?: string;
  bio?: string;
  stats?: Array<{ label: string; value: string | number }>;
  actions?: React.ReactNode;
  coverImage?: string;
}

export interface StatsCardProps extends CardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
    label?: string;
  };
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'gray';
}

export interface InteractiveCardProps extends CardProps {
  selected?: boolean;
  onSelect?: () => void;
  disabled?: boolean;
  badge?: React.ReactNode;
}
