'use client';

import React, { useState } from 'react';
import { Flame, Clock, TrendingUp, ArrowUpDown, Zap, Star, ChevronDown } from 'lucide-react';
import { PostSortType, TopTimeRange } from '../types';

interface PostFiltersProps {
  sortType: PostSortType;
  timeRange: TopTimeRange;
  onSortChange: (sort: PostSortType) => void;
  onTimeRangeChange: (range: TopTimeRange) => void;
}

export const PostFilters: React.FC<PostFiltersProps> = ({
  sortType,
  timeRange,
  onSortChange,
  onTimeRangeChange,
}) => {
  const [showTimeRange, setShowTimeRange] = useState(false);

  const sortOptions: { value: PostSortType; icon: React.ReactNode; label: string }[] = [
    { value: 'hot', icon: <Flame className="w-4 h-4" />, label: 'Hot' },
    { value: 'new', icon: <Clock className="w-4 h-4" />, label: 'New' },
    { value: 'top', icon: <TrendingUp className="w-4 h-4" />, label: 'Top' },
    { value: 'rising', icon: <Zap className="w-4 h-4" />, label: 'Rising' },
  ];

  const timeRangeOptions: { value: TopTimeRange; label: string }[] = [
    { value: 'hour', label: 'Now' },
    { value: 'day', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'year', label: 'This Year' },
    { value: 'all', label: 'All Time' },
  ];

  const currentTimeLabel = timeRangeOptions.find((opt) => opt.value === timeRange)?.label || 'Today';

  return (
    <div className="flex items-center gap-2 p-2 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
      {/* Sort options */}
      {sortOptions.map((option) => (
        <button
          key={option.value}
          onClick={() => onSortChange(option.value)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            sortType === option.value
              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          {option.icon}
          <span className="hidden sm:inline">{option.label}</span>
        </button>
      ))}

      {/* Time range dropdown (for Top sort) */}
      {sortType === 'top' && (
        <div className="relative ml-2">
          <button
            onClick={() => setShowTimeRange(!showTimeRange)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            {currentTimeLabel}
            <ChevronDown className="w-4 h-4" />
          </button>

          {showTimeRange && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowTimeRange(false)}
              />
              <div className="absolute top-full left-0 mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20 min-w-[120px]">
                {timeRangeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      onTimeRangeChange(option.value);
                      setShowTimeRange(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-lg last:rounded-b-lg ${
                      timeRange === option.value
                        ? 'text-blue-600 dark:text-blue-400 font-medium'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default PostFilters;
