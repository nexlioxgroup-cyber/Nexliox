'use client';

import React from 'react';
import { Shield, Crown, Wrench } from 'lucide-react';

interface ModeratorBadgeProps {
  role: 'admin' | 'moderator' | 'helper';
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const ModeratorBadge: React.FC<ModeratorBadgeProps> = ({
  role,
  showLabel = false,
  size = 'sm',
}) => {
  const config = {
    admin: {
      icon: Crown,
      label: 'Admin',
      bgColor: 'bg-red-100 dark:bg-red-900/30',
      textColor: 'text-red-600 dark:text-red-400',
      iconColor: 'text-red-500',
    },
    moderator: {
      icon: Shield,
      label: 'Mod',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
      textColor: 'text-green-600 dark:text-green-400',
      iconColor: 'text-green-500',
    },
    helper: {
      icon: Wrench,
      label: 'Helper',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
      textColor: 'text-blue-600 dark:text-blue-400',
      iconColor: 'text-blue-500',
    },
  };

  const { icon: Icon, label, bgColor, textColor, iconColor } = config[role];

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded font-medium ${bgColor} ${textColor} ${sizeClasses[size]}`}
    >
      <Icon className={`${iconSizes[size]} ${iconColor}`} />
      {showLabel && <span>{label}</span>}
    </span>
  );
};

export default ModeratorBadge;
