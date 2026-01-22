'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Star, ThumbsUp, CheckCircle, ImageIcon } from 'lucide-react';
import { Review } from '../types';

interface ReviewCardProps {
  review: Review;
  onHelpful?: (reviewId: string) => void;
  onReport?: (reviewId: string) => void;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review, onHelpful, onReport }) => {
  return (
    <div className="border-b border-gray-200 dark:border-gray-700 pb-6 mb-6 last:border-0 last:mb-0 last:pb-0">
      {/* Reviewer Info */}
      <div className="flex items-start gap-4 mb-3">
        <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
          {review.userAvatar ? (
            <Image
              src={review.userAvatar}
              alt={review.userName}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500 font-semibold">
              {review.userName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {review.userName}
            </span>
            {review.verifiedPurchase && (
              <span className="flex items-center gap-1 text-xs text-green-600">
                <CheckCircle className="w-3 h-3" />
                Verified Purchase
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Reviewed on {new Date(review.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
      </div>

      {/* Rating & Title */}
      <div className="mb-2">
        <div className="flex items-center gap-2">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < review.rating
                    ? 'text-yellow-400 fill-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <h4 className="font-semibold text-gray-900 dark:text-gray-100">
            {review.title}
          </h4>
        </div>
      </div>

      {/* Review Content */}
      <p className="text-gray-700 dark:text-gray-300 mb-3 whitespace-pre-line">
        {review.content}
      </p>

      {/* Review Images */}
      {review.images && review.images.length > 0 && (
        <div className="flex gap-2 mb-3 flex-wrap">
          {review.images.map((image, index) => (
            <div
              key={index}
              className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 cursor-pointer hover:opacity-80 transition-opacity"
            >
              <Image
                src={image}
                alt={`Review image ${index + 1}`}
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Helpful & Report Actions */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => onHelpful?.(review.id)}
          className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
        >
          <ThumbsUp className="w-4 h-4" />
          Helpful ({review.helpfulCount})
        </button>
        <button
          onClick={() => onReport?.(review.id)}
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-red-600 transition-colors"
        >
          Report
        </button>
      </div>
    </div>
  );
};

interface ReviewsListProps {
  reviews: Review[];
  totalReviews: number;
  averageRating: number;
  ratingDistribution: { [key: number]: number };
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoading?: boolean;
}

export const ReviewsList: React.FC<ReviewsListProps> = ({
  reviews,
  totalReviews,
  averageRating,
  ratingDistribution,
  onLoadMore,
  hasMore = false,
  isLoading = false
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
      {/* Summary Header */}
      <div className="flex flex-col md:flex-row gap-6 mb-8 pb-6 border-b border-gray-200 dark:border-gray-700">
        {/* Average Rating */}
        <div className="text-center md:text-left">
          <div className="text-5xl font-bold text-gray-900 dark:text-white mb-1">
            {averageRating.toFixed(1)}
          </div>
          <div className="flex items-center justify-center md:justify-start mb-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < Math.round(averageRating)
                    ? 'text-yellow-400 fill-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {totalReviews.toLocaleString()} global ratings
          </p>
        </div>

        {/* Rating Distribution */}
        <div className="flex-1">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = ratingDistribution[rating] || 0;
            const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
            return (
              <div key={rating} className="flex items-center gap-2 mb-1">
                <span className="text-sm text-blue-600 hover:underline cursor-pointer w-16">
                  {rating} star
                </span>
                <div className="flex-1 h-4 bg-gray-200 dark:bg-gray-700 rounded overflow-hidden">
                  <div
                    className="h-full bg-yellow-400 rounded"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400 w-12 text-right">
                  {percentage.toFixed(0)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reviews List */}
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Customer Reviews
      </h3>

      {reviews.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">
            No reviews yet. Be the first to review this product!
          </p>
        </div>
      ) : (
        <>
          <div>
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>

          {hasMore && (
            <button
              onClick={onLoadMore}
              disabled={isLoading}
              className="w-full mt-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Loading...' : 'Load More Reviews'}
            </button>
          )}
        </>
      )}
    </div>
  );
};

export default ReviewCard;
