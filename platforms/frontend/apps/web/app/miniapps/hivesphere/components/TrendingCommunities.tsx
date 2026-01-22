'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { TrendingUp } from 'lucide-react';
import { Community } from '../types';
import { useTrendingCommunities } from '../hooks/useCommunity';
import { formatMemberCount } from '../utils';

interface TrendingCommunitiesProps {
  limit?: number;
}

export const TrendingCommunities: React.FC<TrendingCommunitiesProps> = ({
  limit = 5,
}) => {
  const { communities, isLoading, error } = useTrendingCommunities(limit);

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-orange-500" />
            Trending Communities
          </h3>
        </div>
        <div className="p-4 space-y-3">
          {[...Array(limit)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700" />
              <div className="flex-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-1" />
                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || communities.length === 0) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-orange-500" />
          Trending Communities
        </h3>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        {communities.map((community, index) => (
          <Link
            key={community.id}
            href={`/miniapps/hivesphere/communities/${community.name}`}
            className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <span className="text-sm font-medium text-gray-500 w-4">
              {index + 1}
            </span>
            <div className="relative w-8 h-8 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
              {community.iconUrl ? (
                <Image
                  src={community.iconUrl}
                  alt={community.displayName}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-500">
                  {community.displayName[0].toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                h/{community.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatMemberCount(community.memberCount)}
              </p>
            </div>
            <TrendingUp className="w-4 h-4 text-green-500" />
          </Link>
        ))}
      </div>
      <Link
        href="/miniapps/hivesphere/communities"
        className="block p-3 text-center text-sm text-blue-600 hover:bg-gray-50 dark:hover:bg-gray-800 border-t border-gray-200 dark:border-gray-700"
      >
        View All
      </Link>
    </div>
  );
};

export default TrendingCommunities;
