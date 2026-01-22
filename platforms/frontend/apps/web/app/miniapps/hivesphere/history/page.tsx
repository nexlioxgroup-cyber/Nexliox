'use client';

import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share, Bookmark, User, Users, Clock, ChevronUp, ChevronDown, MoreHorizontal, X } from 'lucide-react';

// Mock data for history posts
const mockHistoryPosts = [
  {
    id: '1',
    title: 'React 18 features overview',
    content: 'Exploring the new features in React 18 including concurrent rendering.',
    author: 'u/react_dev',
    subreddit: 'r/reactjs',
    timestamp: '2 hours ago',
    upvotes: 245,
    downvotes: 12,
    comments: 89,
    awards: 3,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
  {
    id: '2',
    title: 'TypeScript best practices',
    content: 'Tips for writing clean and maintainable TypeScript code.',
    author: 'u/ts_expert',
    subreddit: 'r/typescript',
    timestamp: '1 day ago',
    upvotes: 189,
    downvotes: 5,
    comments: 67,
    awards: 2,
    isUpvoted: true,
    isDownvoted: false,
    isSaved: true,
  },
  {
    id: '3',
    title: 'State management in 2024',
    content: 'Comparison of different state management solutions.',
    author: 'u/state_master',
    subreddit: 'r/webdev',
    timestamp: '3 days ago',
    upvotes: 156,
    downvotes: 8,
    comments: 124,
    awards: 1,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
  {
    id: '4',
    title: 'CSS frameworks comparison',
    content: 'Which CSS framework should you use in 2024?',
    author: 'u/css_guru',
    subreddit: 'r/css',
    timestamp: '1 week ago',
    upvotes: 312,
    downvotes: 3,
    comments: 98,
    awards: 5,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: true,
  },
];

const HiveSphereHistoryPage = () => {
  const [posts, setPosts] = useState(mockHistoryPosts);
  const [showAll, setShowAll] = useState(true);
  const [filter, setFilter] = useState<'all' | 'upvoted' | 'downvoted' | 'saved'>('all');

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

  const handleSave = (id: string) => {
    setPosts(posts.map(post => 
      post.id === id ? { ...post, isSaved: !post.isSaved } : post
    ));
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all history?')) {
      setPosts([]);
    }
  };

  const removePost = (id: string) => {
    setPosts(posts.filter(post => post.id !== id));
  };

  // Filter posts based on selected filter
  const filteredPosts = posts.filter(post => {
    if (filter === 'upvoted') return post.isUpvoted;
    if (filter === 'downvoted') return post.isDownvoted;
    if (filter === 'saved') return post.isSaved;
    return true; // 'all'
  });

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="px-4 py-3 flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">View History</h1>
            <div className="flex space-x-2">
              <button
                onClick={clearHistory}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Clear History
              </button>
            </div>
          </div>
          <div className="px-4 py-2 flex space-x-4 border-t">
            {(['all', 'upvoted', 'downvoted', 'saved'] as const).map((option) => (
              <button
                key={option}
                onClick={() => setFilter(option)}
                className={`px-3 py-1 rounded-full text-xs ${
                  filter === option
                    ? 'bg-gray-800 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </header>

        <div className="flex">
          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {filteredPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-lg">
                <Clock className="h-16 w-16 text-gray-400 mb-4" />
                <h2 className="text-xl font-bold text-gray-900 mb-2">No browsing history</h2>
                <p className="text-gray-600 mb-6">Posts you view will appear here</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-300">
                {filteredPosts.map((post) => (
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
                              onClick={() => handleSave(post.id)}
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

                        {/* Remove from history */}
                        <button 
                          onClick={() => removePost(post.id)}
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
              <h3 className="font-bold text-gray-900 mb-3">Your History</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-1">
                  <span className="text-gray-700">Total viewed</span>
                  <span className="text-sm text-gray-500">{posts.length} posts</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-gray-700">Upvoted</span>
                  <span className="text-sm text-gray-500">{posts.filter(p => p.isUpvoted).length} posts</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-gray-700">Saved</span>
                  <span className="text-sm text-gray-500">{posts.filter(p => p.isSaved).length} posts</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-bold text-gray-900 mb-3">Privacy Note</h3>
              <p className="text-sm text-gray-600">
                Your browsing history is stored locally in your browser and is not shared with anyone.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default HiveSphereHistoryPage;