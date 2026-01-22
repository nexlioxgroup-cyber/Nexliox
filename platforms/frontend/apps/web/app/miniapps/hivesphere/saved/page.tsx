'use client';

import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share, Bookmark, User, Users, Clock, ChevronUp, ChevronDown, MoreHorizontal, X } from 'lucide-react';

// Mock data for saved posts
const mockSavedPosts = [
  {
    id: '1',
    title: 'How to learn React in 2024',
    content: 'Comprehensive guide to learning React from scratch with the latest features.',
    author: 'u/react_guru',
    subreddit: 'r/reactjs',
    timestamp: '2 days ago',
    upvotes: 456,
    downvotes: 12,
    comments: 89,
    awards: 3,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: true,
  },
  {
    id: '2',
    title: 'Best practices for TypeScript',
    content: 'Tips and tricks for writing clean and maintainable TypeScript code.',
    author: 'u/ts_expert',
    subreddit: 'r/typescript',
    timestamp: '1 week ago',
    upvotes: 321,
    downvotes: 5,
    comments: 67,
    awards: 2,
    isUpvoted: true,
    isDownvoted: false,
    isSaved: true,
  },
  {
    id: '3',
    title: 'State management solutions compared',
    content: 'Comparison of different state management solutions in 2024.',
    author: 'u/state_master',
    subreddit: 'r/webdev',
    timestamp: '3 weeks ago',
    upvotes: 289,
    downvotes: 8,
    comments: 124,
    awards: 1,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: true,
  },
];

const HiveSphereSavedPage = () => {
  const [posts, setPosts] = useState(mockSavedPosts);

  const handleVote = (id: string, type: 'up' | 'down') => {
    setPosts(posts.map(post => {
      if (post.id === id) {
        if (type === 'up') {
          const newUpvote = !post.isUpvoted;
          const newDownvote = post.isDownvoted ? false : post.isDownvoted;
          return {
            ...post,
            isUpvoted: newUpvote,
            isDownvoted: newDownvote,
            upvotes: newUpvote ? post.upvotes + 1 : post.upvotes - (post.isUpvoted ? 1 : 0),
            downvotes: newDownvote ? post.downvotes + 1 : post.downvotes - (post.isDownvoted ? 1 : 0),
          };
        } else {
          const newDownvote = !post.isDownvoted;
          const newUpvote = post.isUpvoted ? false : post.isUpvoted;
          return {
            ...post,
            isDownvoted: newDownvote,
            isUpvoted: newUpvote,
            downvotes: newDownvote ? post.downvotes + 1 : post.downvotes - (post.isDownvoted ? 1 : 0),
            upvotes: newUpvote ? post.upvotes + 1 : post.upvotes - (post.isUpvoted ? 1 : 0),
          };
        }
      }
      return post;
    }));
  };

  const handleUnsave = (id: string) => {
    setPosts(posts.filter(post => post.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="px-4 py-3 flex items-center">
            <h1 className="text-xl font-bold text-gray-900">Saved Posts</h1>
            <div className="ml-4 flex items-center text-sm text-gray-500">
              <Bookmark className="h-4 w-4 text-blue-500 fill-current mr-1" />
              <span>{posts.length} saved items</span>
            </div>
          </div>
        </header>

        <div className="flex">
          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {posts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-lg">
                <Bookmark className="h-16 w-16 text-gray-400 mb-4" />
                <h2 className="text-xl font-bold text-gray-900 mb-2">No saved posts yet</h2>
                <p className="text-gray-600 mb-6">Posts you save will appear here</p>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full">
                  Explore Communities
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-300">
                {posts.map((post) => (
                  <div key={post.id} className="bg-white hover:bg-gray-50 transition-colors">
                    <div className="p-4">
                      <div className="flex">
                        {/* Vote Section */}
                        <div className="flex flex-col items-center mr-3">
                          <button
                            onClick={() => handleVote(post.id, 'up')}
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
                            onClick={() => handleVote(post.id, 'down')}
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
                              onClick={() => handleUnsave(post.id)}
                            >
                              <Bookmark className="h-4 w-4 text-blue-500 fill-current" />
                              <span className="text-xs">Saved</span>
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

                        {/* Remove from saved */}
                        <button 
                          onClick={() => handleUnsave(post.id)}
                          className="ml-4 text-gray-400 hover:text-gray-600 p-1"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>

          {/* Sidebar */}
          <aside className="w-80 ml-6 mt-4 hidden lg:block">
            <div className="bg-white rounded-lg shadow p-4 mb-4">
              <h3 className="font-bold text-gray-900 mb-3">Saved Categories</h3>
              <div className="space-y-2">
                {['All saved', 'Articles', 'Images', 'Videos', 'Discussions'].map((category) => (
                  <div key={category} className="flex items-center justify-between py-1">
                    <span className="text-gray-700">{category}</span>
                    <span className="text-xs text-gray-500">12</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-bold text-gray-900 mb-3">Tips for organizing</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start">
                  <Bookmark className="h-4 w-4 text-blue-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span>Save posts to read later</span>
                </li>
                <li className="flex items-start">
                  <Clock className="h-4 w-4 text-blue-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span>Access saved posts anytime</span>
                </li>
                <li className="flex items-start">
                  <X className="h-4 w-4 text-blue-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span>Remove posts when you're done</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default HiveSphereSavedPage;