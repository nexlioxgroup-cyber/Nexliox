'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Users, Globe, Lock, Eye } from 'lucide-react';
import { Community } from '../types';
import { formatMemberCount, formatOnlineCount } from '../utils';
import { useCommunitySubscription } from '../hooks/useSubscriptions';

interface CommunityCardProps {
  community: Community;
  variant?: 'default' | 'compact' | 'large';
  showJoinButton?: boolean;
  showOnlineCount?: boolean;
}

export const CommunityCard: React.FC<CommunityCardProps> = ({
  community,
  variant = 'default',
  showJoinButton = true,
  showOnlineCount = true,
}) => {
  const { isSubscribed, isJoining, toggle } = useCommunitySubscription(community.id);

  const handleJoinClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggle();
  };

  if (variant === 'compact') {
    return (
      <Link
        href={`/miniapps/hivesphere/communities/${community.name}`}
        className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        <div className="relative w-8 h-8 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
          {community.iconUrl ? (
            <Image
              src={community.iconUrl}
              alt={community.displayName}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm font-bold text-gray-500">
              {community.displayName[0].toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
              h/{community.name}
            </span>
            {community.isPrivate && <Lock className="w-3 h-3 text-gray-400" />}
            {community.isNsfw && (
              <span className="text-xs px-1 py-0.5 bg-red-100 text-red-600 rounded">NSFW</span>
            )}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {formatMemberCount(community.memberCount)}
          </span>
        </div>
      </Link>
    );
  }

  if (variant === 'large') {
    return (
      <Link
        href={`/miniapps/hivesphere/communities/${community.name}`}
        className="block bg-white dark:bg-gray-900 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-colors"
      >
        {/* Banner */}
        <div className="relative h-32 bg-gradient-to-r from-blue-500 to-purple-500">
          {community.bannerUrl && (
            <Image
              src={community.bannerUrl}
              alt={`${community.displayName} banner`}
              fill
              className="object-cover"
            />
          )}
        </div>

        {/* Content */}
        <div className="p-4 -mt-8">
          <div className="flex items-end gap-4 mb-4">
            <div className="relative w-16 h-16 rounded-full overflow-hidden bg-white dark:bg-gray-800 border-4 border-white dark:border-gray-900">
              {community.iconUrl ? (
                <Image
                  src={community.iconUrl}
                  alt={community.displayName}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-500 bg-gray-200 dark:bg-gray-700">
                  {community.displayName[0].toUpperCase()}
                </div>
              )}
            </div>
            {showJoinButton && (
              <button
                onClick={handleJoinClick}
                disabled={isJoining}
                className={`ml-auto px-4 py-2 rounded-full font-medium text-sm transition-colors ${
                  isSubscribed
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isJoining ? '...' : isSubscribed ? 'Joined' : 'Join'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {community.displayName}
            </h3>
            {community.isPrivate && <Lock className="w-4 h-4 text-gray-400" />}
            {community.isNsfw && (
              <span className="text-xs px-1.5 py-0.5 bg-red-100 text-red-600 rounded">NSFW</span>
            )}
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">h/{community.name}</p>

          <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-4">
            {community.shortDescription || community.description}
          </p>

          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{formatMemberCount(community.memberCount)}</span>
            </div>
            {showOnlineCount && (
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span>{formatOnlineCount(community.onlineCount)}</span>
              </div>
            )}
          </div>
        </div>
      </Link>
    );
  }

  // Default variant
  return (
    <Link
      href={`/miniapps/hivesphere/communities/${community.name}`}
      className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-colors"
    >
      <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
        {community.iconUrl ? (
          <Image
            src={community.iconUrl}
            alt={community.displayName}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-lg font-bold text-gray-500">
            {community.displayName[0].toUpperCase()}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate">
            h/{community.name}
          </h3>
          {community.isPrivate && <Lock className="w-4 h-4 text-gray-400" />}
          {community.isNsfw && (
            <span className="text-xs px-1 py-0.5 bg-red-100 text-red-600 rounded">NSFW</span>
          )}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
          {community.shortDescription || community.description}
        </p>
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
          <span>{formatMemberCount(community.memberCount)}</span>
          {showOnlineCount && (
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
              {formatOnlineCount(community.onlineCount)}
            </span>
          )}
        </div>
      </div>

      {showJoinButton && (
        <button
          onClick={handleJoinClick}
          disabled={isJoining}
          className={`flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-colors ${
            isSubscribed
              ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isJoining ? '...' : isSubscribed ? 'Joined' : 'Join'}
        </button>
      )}
    </Link>
  );
};

export default CommunityCard;
