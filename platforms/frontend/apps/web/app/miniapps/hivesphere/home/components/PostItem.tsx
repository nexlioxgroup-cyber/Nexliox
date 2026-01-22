'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Share, Bookmark, ChevronUp, ChevronDown, MoreHorizontal } from 'lucide-react';
import { Post } from '../utils/votingUtils';

interface PostItemProps {
  post: Post;
  onVote: (id: string, type: 'up' | 'down') => void;
  onSave: (id: string) => void;
}

const PostItem = ({ post, onVote, onSave }: PostItemProps) => {
  return (
    <div className="bg-white hover:bg-gray-50 transition-colors">
      <div className="p-4">
        <div className="flex">
          {/* Vote Section */}
          <div className="flex flex-col items-center mr-3">
            <button
              onClick={() => onVote(post.id, 'up')}
              className={`p-1 rounded hover:bg-gray-200 ${
                post.isUpvoted ? 'text-orange-500' : 'text-gray-400'
              }`}
            >
              <ChevronUp className="h-6 w-6" />
            </button>
            <span className={`text-xs font-semibold ${
              post.isUpvoted ? 'text-orange-500' : post.isDownvoted ? 'text-blue-500' : 'text-gray-900'
            }`}>
              {post.upvotes - post.downvotes}
            </span>
            <button
              onClick={() => onVote(post.id, 'down')}
              className={`p-1 rounded hover:bg-gray-200 ${
                post.isDownvoted ? 'text-blue-500' : 'text-gray-400'
              }`}
            >
              <ChevronDown className="h-6 w-6" />
            </button>
          </div>

          {/* Post Content */}
          <div className="flex-1">
            <div className="flex items-center text-xs text-gray-500 mb-1">
              <span className="font-medium text-gray-900">{post.subreddit}</span>
              <span className="mx-1">•</span>
              <span>Posted by {post.author}</span>
              <span className="mx-1">•</span>
              <span>{post.timestamp}</span>
            </div>

            <h2 className="text-lg font-medium text-gray-900 mb-2">{post.title}</h2>
            {post.content && (
              <p className="text-gray-800 mb-3">{post.content}</p>
            )}

            <div className="flex items-center space-x-4 text-gray-500">
              <button 
                className="flex items-center space-x-1 hover:bg-gray-200 p-1 rounded"
                onClick={() => onSave(post.id)}
              >
                <Bookmark className={`h-4 w-4 ${post.isSaved ? 'text-blue-500 fill-current' : ''}`} />
                <span className="text-xs">Save</span>
              </button>
              <button className="flex items-center space-x-1 hover:bg-gray-200 p-1 rounded">
                <Share className="h-4 w-4" />
                <span className="text-xs">Share</span>
              </button>
              <button className="flex items-center space-x-1 hover:bg-gray-200 p-1 rounded">
                <MessageCircle className="h-4 w-4" />
                <span className="text-xs">{post.comments}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostItem;