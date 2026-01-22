'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  MessageSquare,
  Share2,
  Bookmark,
  MoreHorizontal,
  ExternalLink,
  Lock,
  Pin,
  Award,
  AlertTriangle,
} from 'lucide-react';
import { Post, Flair } from '../types';
import { formatVoteCount, getTimeAgo, extractDomain, truncateText } from '../utils';
import { VoteButton } from './VoteButton';
import { UserFlair as UserFlairComponent } from './UserFlair';
import { MediaGallery } from './MediaGallery';
import { PollWidget } from './PollWidget';

interface PostCardProps {
  post: Post;
  variant?: 'default' | 'compact' | 'full';
  showCommunity?: boolean;
  onVote?: (direction: 'up' | 'down' | null) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  variant = 'default',
  showCommunity = true,
  onVote,
}) => {
  const [showMenu, setShowMenu] = React.useState(false);
  const [isSaved, setIsSaved] = React.useState(!!post.savedAt);

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSaved(!isSaved);
    // API call would go here
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: post.title,
        url: `${window.location.origin}${post.permalink}`,
      });
    } else {
      navigator.clipboard.writeText(`${window.location.origin}${post.permalink}`);
    }
  };

  const renderFlair = (flair: Flair) => (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
      style={{ backgroundColor: flair.backgroundColor, color: flair.textColor }}
    >
      {flair.emoji && <span className="mr-1">{flair.emoji}</span>}
      {flair.text}
    </span>
  );

  const renderAwards = () => {
    if (!post.awards.length) return null;
    return (
      <div className="flex items-center gap-1">
        {post.awards.slice(0, 3).map((award) => (
          <div key={award.id} className="flex items-center">
            <Image
              src={award.awardIconUrl}
              alt={award.awardName}
              width={16}
              height={16}
              className="rounded"
            />
            {award.count > 1 && (
              <span className="text-xs text-gray-500 ml-0.5">{award.count}</span>
            )}
          </div>
        ))}
        {post.awards.length > 3 && (
          <span className="text-xs text-gray-500">+{post.awards.length - 3}</span>
        )}
      </div>
    );
  };

  const renderContent = () => {
    switch (post.type) {
      case 'image':
      case 'video':
        return post.mediaItems && <MediaGallery items={post.mediaItems} />;
      case 'link':
        return (
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-blue-600 hover:underline text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
            {extractDomain(post.url!)}
          </a>
        );
      case 'poll':
        return post.poll && <PollWidget poll={post.poll} postId={post.id} />;
      default:
        return post.content && (
          <div
            className="text-gray-700 dark:text-gray-300 text-sm prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: post.contentHtml || '' }}
          />
        );
    }
  };

  if (variant === 'compact') {
    return (
      <Link
        href={post.permalink}
        className="flex gap-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <VoteButton
          score={post.score}
          voteStatus={post.voteStatus}
          type="post"
          id={post.id}
          compact
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {post.isPinned && <Pin className="w-3 h-3 text-green-500" />}
            {post.isLocked && <Lock className="w-3 h-3 text-yellow-500" />}
            {post.flair && renderFlair(post.flair)}
            <span className="text-gray-900 dark:text-gray-100 font-medium truncate">
              {post.title}
            </span>
            {post.isNsfw && (
              <span className="text-xs px-1 py-0.5 bg-red-100 text-red-600 rounded">NSFW</span>
            )}
            {post.isSpoiler && (
              <span className="text-xs px-1 py-0.5 bg-gray-200 text-gray-600 rounded">Spoiler</span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
            {showCommunity && <span>h/{post.communityName}</span>}
            <span>•</span>
            <span>{post.authorUsername}</span>
            <span>•</span>
            <span>{getTimeAgo(post.createdAt)}</span>
            <span>•</span>
            <span>{post.commentCount} comments</span>
          </div>
        </div>

        {post.thumbnailUrl && (
          <div className="relative w-16 h-16 rounded overflow-hidden flex-shrink-0">
            <Image
              src={post.thumbnailUrl}
              alt=""
              fill
              className="object-cover"
            />
          </div>
        )}
      </Link>
    );
  }

  return (
    <article className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
      <div className="flex">
        {/* Vote column */}
        <div className="flex flex-col items-center p-2 bg-gray-50 dark:bg-gray-800/50 rounded-l-lg">
          <VoteButton
            score={post.score}
            voteStatus={post.voteStatus}
            type="post"
            id={post.id}
          />
        </div>

        {/* Content */}
        <div className="flex-1 p-3">
          {/* Post header */}
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-2 flex-wrap">
            {showCommunity && (
              <>
                <Link
                  href={`/miniapps/hivesphere/communities/${post.communityName}`}
                  className="flex items-center gap-1 font-medium text-gray-900 dark:text-gray-100 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {post.communityIcon && (
                    <Image
                      src={post.communityIcon}
                      alt=""
                      width={20}
                      height={20}
                      className="rounded-full"
                    />
                  )}
                  h/{post.communityName}
                </Link>
                <span>•</span>
              </>
            )}
            <span>Posted by</span>
            <Link
              href={`/miniapps/hivesphere/user/${post.authorUsername}`}
              className="hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              u/{post.authorUsername}
            </Link>
            {post.authorFlair && <UserFlairComponent flair={post.authorFlair} />}
            <span>{getTimeAgo(post.createdAt)}</span>
            {post.editedAt && <span>(edited)</span>}
            {renderAwards()}
          </div>

          {/* Title */}
          <Link href={post.permalink}>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2 flex-wrap">
              {post.isPinned && <Pin className="w-4 h-4 text-green-500" />}
              {post.isLocked && <Lock className="w-4 h-4 text-yellow-500" />}
              {post.flair && renderFlair(post.flair)}
              <span>{post.title}</span>
              {post.isNsfw && (
                <span className="text-xs px-1.5 py-0.5 bg-red-100 text-red-600 rounded font-normal">
                  NSFW
                </span>
              )}
              {post.isSpoiler && (
                <span className="text-xs px-1.5 py-0.5 bg-gray-200 text-gray-600 rounded font-normal">
                  Spoiler
                </span>
              )}
              {post.isOC && (
                <span className="text-xs px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded font-normal">
                  OC
                </span>
              )}
            </h2>
          </Link>

          {/* Post content */}
          {variant === 'full' ? (
            <div className="mb-4">{renderContent()}</div>
          ) : (
            post.content && (
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-3">
                {truncateText(post.content, 300)}
              </p>
            )
          )}

          {/* Thumbnail for link posts */}
          {post.type === 'link' && post.thumbnailUrl && variant !== 'full' && (
            <div className="relative w-full h-48 mb-3 rounded overflow-hidden">
              <Image
                src={post.thumbnailUrl}
                alt=""
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <ExternalLink className="w-8 h-8 text-white" />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
            <Link
              href={post.permalink}
              className="flex items-center gap-1 px-3 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm font-medium"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{post.commentCount} Comments</span>
            </Link>

            <button
              onClick={handleShare}
              className="flex items-center gap-1 px-3 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm font-medium"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>

            <button
              onClick={handleSave}
              className={`flex items-center gap-1 px-3 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm font-medium ${
                isSaved ? 'text-yellow-500' : ''
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button className="flex items-center gap-1 px-3 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm font-medium">
              <Award className="w-4 h-4" />
              <span>Award</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                  <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
                    Hide
                  </button>
                  <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-red-500">
                    <AlertTriangle className="w-4 h-4 inline mr-2" />
                    Report
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
