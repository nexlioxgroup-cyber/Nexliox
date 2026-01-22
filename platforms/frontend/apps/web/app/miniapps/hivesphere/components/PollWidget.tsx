'use client';

import React, { useState } from 'react';
import { BarChart2, CheckCircle } from 'lucide-react';
import { Poll, PollOption } from '../types';
import { getTimeAgo } from '../utils';

interface PollWidgetProps {
  poll: Poll;
  postId: string;
  onVote?: (optionId: string) => void;
}

export const PollWidget: React.FC<PollWidgetProps> = ({
  poll,
  postId,
  onVote,
}) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(
    poll.userVotedOptionId || null
  );
  const [isVoting, setIsVoting] = useState(false);
  const [localPoll, setLocalPoll] = useState(poll);

  const hasVoted = !!poll.userVotedOptionId || selectedOption !== null;
  const canVote = !poll.hasEnded && !hasVoted;

  const handleVote = async (optionId: string) => {
    if (!canVote || isVoting) return;

    setIsVoting(true);
    setSelectedOption(optionId);

    try {
      const response = await fetch(`/api/v1/posts/${postId}/poll/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ optionId }),
      });

      if (!response.ok) {
        throw new Error('Failed to vote');
      }

      const updatedPoll = await response.json();
      setLocalPoll(updatedPoll);
      onVote?.(optionId);
    } catch (error) {
      console.error('Vote failed:', error);
      setSelectedOption(null);
    } finally {
      setIsVoting(false);
    }
  };

  const getPercentage = (option: PollOption) => {
    if (localPoll.totalVotes === 0) return 0;
    return Math.round((option.voteCount / localPoll.totalVotes) * 100);
  };

  const endDate = new Date(poll.endsAt);
  const timeRemaining = poll.hasEnded
    ? 'Voting ended'
    : `Ends ${getTimeAgo(poll.endsAt).replace(' ago', '')}`;

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4">
        <BarChart2 className="w-5 h-5 text-blue-500" />
        <span className="font-medium text-gray-900 dark:text-gray-100">
          {poll.question || 'Poll'}
        </span>
      </div>

      <div className="space-y-2">
        {localPoll.options.map((option) => {
          const percentage = getPercentage(option);
          const isSelected = selectedOption === option.id || poll.userVotedOptionId === option.id;
          const isWinning = localPoll.options.every(
            (o) => option.voteCount >= o.voteCount
          );

          if (hasVoted || poll.hasEnded) {
            // Show results
            return (
              <div
                key={option.id}
                className={`relative rounded-lg overflow-hidden border ${
                  isSelected
                    ? 'border-blue-500'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                {/* Progress bar */}
                <div
                  className={`absolute inset-0 ${
                    isSelected ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-gray-100 dark:bg-gray-800'
                  }`}
                  style={{ width: `${percentage}%` }}
                />

                {/* Content */}
                <div className="relative flex items-center justify-between p-3">
                  <div className="flex items-center gap-2">
                    {isSelected && (
                      <CheckCircle className="w-4 h-4 text-blue-500" />
                    )}
                    <span
                      className={`text-sm ${
                        isWinning
                          ? 'font-semibold text-gray-900 dark:text-gray-100'
                          : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {option.text}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {percentage}%
                  </span>
                </div>
              </div>
            );
          }

          // Show voting options
          return (
            <button
              key={option.id}
              onClick={() => handleVote(option.id)}
              disabled={isVoting}
              className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 text-left text-sm text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-blue-500 transition-colors disabled:opacity-50"
            >
              {option.text}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-4 text-xs text-gray-500 dark:text-gray-400">
        <span>{localPoll.totalVotes.toLocaleString()} votes</span>
        <span>{timeRemaining}</span>
      </div>
    </div>
  );
};

export default PollWidget;
