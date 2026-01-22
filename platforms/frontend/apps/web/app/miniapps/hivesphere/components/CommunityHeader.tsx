'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Users, Settings, Plus } from 'lucide-react';
import { Community } from '../types';
import { formatMemberCount, formatOnlineCount } from '../utils';
import { useCommunitySubscription } from '../hooks/useSubscriptions';

interface CommunityHeaderProps {
  community: Community;
  showActions?: boolean;
  isModerator?: boolean;
}

export const CommunityHeader: React.FC<CommunityHeaderProps> = ({
  community,
  showActions = true,
  isModerator = false,
}) => {
  const { isSubscribed, isJoining, toggle } = useCommunitySubscription(community.id);

  return (
    <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
      {/* Banner */}
      <div
        className="relative h-32 md:h-48 bg-gradient-to-r from-blue-500 to-purple-600"
        style={
          community.themeColor
            ? { background: `linear-gradient(to right, ${community.themeColor}, ${community.themeColor}88)` }
            : undefined
        }
      >
        {community.bannerUrl && (
          <Image
            src={community.bannerUrl}
            alt={`${community.displayName} banner`}
            fill
            className="object-cover"
            priority
          />
        )}
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 -mt-6 relative">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          {/* Icon */}
          <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden bg-white dark:bg-gray-900 border-4 border-white dark:border-gray-900 flex-shrink-0">
            {community.iconUrl ? (
              <Image
                src={community.iconUrl}
                alt={community.displayName}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-gray-500 bg-gray-200 dark:bg-gray-700">
                {community.displayName[0].toUpperCase()}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 pb-4">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                {community.displayName}
              </h1>
              {community.isNsfw && (
                <span className="px-2 py-1 bg-red-100 text-red-600 text-sm font-medium rounded">
                  NSFW
                </span>
              )}
              {community.isPrivate && (
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-sm font-medium rounded">
                  Private
                </span>
              )}
            </div>
            <p className="text-gray-500 dark:text-gray-400 mt-1">h/{community.name}</p>
          </div>

          {/* Actions */}
          {showActions && (
            <div className="flex items-center gap-3 pb-4">
              <button
                onClick={toggle}
                disabled={isJoining}
                className={`px-6 py-2 rounded-full font-medium transition-colors ${
                  isSubscribed
                    ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isJoining ? '...' : isSubscribed ? 'Joined' : 'Join'}
              </button>

              {isModerator && (
                <Link
                  href={`/miniapps/hivesphere/communities/${community.name}/settings`}
                  className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 py-4 text-sm">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-400" />
            <div>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {community.memberCount.toLocaleString()}
              </span>
              <span className="text-gray-500 dark:text-gray-400 ml-1">Members</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
            <div>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {community.onlineCount.toLocaleString()}
              </span>
              <span className="text-gray-500 dark:text-gray-400 ml-1">Online</span>
            </div>
          </div>
          <div className="hidden md:block text-gray-500 dark:text-gray-400">
            Created {new Date(community.createdAt).toLocaleDateString()}
          </div>
        </div>

        {/* Description */}
        {community.description && (
          <p className="text-gray-600 dark:text-gray-300 text-sm pb-4 max-w-2xl">
            {community.description}
          </p>
        )}

        {/* Create post button */}
        <Link
          href={`/miniapps/hivesphere/communities/${community.name}/submit`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors mb-4"
        >
          <Plus className="w-4 h-4" />
          Create Post
        </Link>
      </div>
    </div>
  );
};

export default CommunityHeader;
