'use client';

import React from 'react';
import { UserFlair as UserFlairType } from '../types';

interface UserFlairProps {
  flair: UserFlairType;
}

export const UserFlair: React.FC<UserFlairProps> = ({ flair }) => {
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium"
      style={{
        backgroundColor: flair.backgroundColor,
        color: flair.textColor,
      }}
    >
      {flair.emoji && <span className="mr-1">{flair.emoji}</span>}
      {flair.text}
    </span>
  );
};

export default UserFlair;
