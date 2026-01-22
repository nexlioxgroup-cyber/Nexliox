'use client';

import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { formatVoteCount } from '../utils';
import { useVoting } from '../hooks/useVoting';

interface VoteButtonProps {
  score: number;
  voteStatus: 'up' | 'down' | null;
  type: 'post' | 'comment';
  id: string;
  compact?: boolean;
  horizontal?: boolean;
}

export const VoteButton: React.FC<VoteButtonProps> = ({
  score: initialScore,
  voteStatus: initialVoteStatus,
  type,
  id,
  compact = false,
  horizontal = false,
}) => {
  const { score, voteStatus, upvote, downvote, isLoading } = useVoting({
    initialScore,
    initialVoteStatus,
    type,
    id,
  });

  if (horizontal) {
    return (
      <div className="flex items-center gap-1">
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            upvote();
          }}
          disabled={isLoading}
          className={`p-1 rounded transition-colors ${
            voteStatus === 'up'
              ? 'text-orange-500 bg-orange-100 dark:bg-orange-900/30'
              : 'text-gray-400 hover:text-orange-500 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
          aria-label="Upvote"
        >
          <ChevronUp className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
        </button>

        <span
          className={`font-semibold min-w-[2rem] text-center ${
            voteStatus === 'up'
              ? 'text-orange-500'
              : voteStatus === 'down'
              ? 'text-blue-500'
              : 'text-gray-600 dark:text-gray-400'
          } ${compact ? 'text-xs' : 'text-sm'}`}
        >
          {formatVoteCount(score)}
        </span>

        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            downvote();
          }}
          disabled={isLoading}
          className={`p-1 rounded transition-colors ${
            voteStatus === 'down'
              ? 'text-blue-500 bg-blue-100 dark:bg-blue-900/30'
              : 'text-gray-400 hover:text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
          aria-label="Downvote"
        >
          <ChevronDown className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
        </button>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="flex items-center gap-0.5">
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            upvote();
          }}
          disabled={isLoading}
          className={`p-0.5 rounded transition-colors ${
            voteStatus === 'up'
              ? 'text-orange-500'
              : 'text-gray-400 hover:text-orange-500'
          }`}
          aria-label="Upvote"
        >
          <ChevronUp className="w-4 h-4" />
        </button>

        <span
          className={`text-xs font-semibold min-w-[1.5rem] text-center ${
            voteStatus === 'up'
              ? 'text-orange-500'
              : voteStatus === 'down'
              ? 'text-blue-500'
              : 'text-gray-600 dark:text-gray-400'
          }`}
        >
          {formatVoteCount(score)}
        </span>

        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            downvote();
          }}
          disabled={isLoading}
          className={`p-0.5 rounded transition-colors ${
            voteStatus === 'down'
              ? 'text-blue-500'
              : 'text-gray-400 hover:text-blue-500'
          }`}
          aria-label="Downvote"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // Vertical layout (default)
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          upvote();
        }}
        disabled={isLoading}
        className={`p-1.5 rounded-full transition-all ${
          voteStatus === 'up'
            ? 'text-orange-500 bg-orange-100 dark:bg-orange-900/30 scale-110'
            : 'text-gray-400 hover:text-orange-500 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
        aria-label="Upvote"
      >
        <ChevronUp className="w-6 h-6" strokeWidth={2.5} />
      </button>

      <span
        className={`text-sm font-bold transition-colors ${
          voteStatus === 'up'
            ? 'text-orange-500'
            : voteStatus === 'down'
            ? 'text-blue-500'
            : 'text-gray-700 dark:text-gray-300'
        }`}
      >
        {formatVoteCount(score)}
      </span>

      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          downvote();
        }}
        disabled={isLoading}
        className={`p-1.5 rounded-full transition-all ${
          voteStatus === 'down'
            ? 'text-blue-500 bg-blue-100 dark:bg-blue-900/30 scale-110'
            : 'text-gray-400 hover:text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
        aria-label="Downvote"
      >
        <ChevronDown className="w-6 h-6" strokeWidth={2.5} />
      </button>
    </div>
  );
};

export default VoteButton;
