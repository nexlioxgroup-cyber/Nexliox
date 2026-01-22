'use client';

import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share, Bookmark, User, Users, TrendingUp, Clock, ChevronUp, ChevronDown, MoreHorizontal } from 'lucide-react';

// Mock data for posts
const mockPosts = [
  {
    id: '1',
    title: 'Most popular post this week',
    content: 'This post is currently trending and has received thousands of upvotes.',
    author: 'u/popular_user',
    subreddit: 'r/popular',
    timestamp: '2 hours ago',
    upvotes: 2450,
    downvotes: 120,
    comments: 890,
    awards: 15,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
  {
    id: '2',
    title: 'Another trending post',
    content: 'This post has been making waves in the community.',
    author: 'u/trending_author',
    subreddit: 'r/trending',
    timestamp: '4 hours ago',
    upvotes: 1890,
    downvotes: 50,
    comments: 1240,
    awards: 8,
    isUpvoted: true,
    isDownvoted: false,
    isSaved: true,
  },
  {
    id: '3',
    title: 'Popular discussion topic',
    content: 'Join the conversation about this hot topic.',
    author: 'u/discussion_lover',
    subreddit: 'r/discussions',
    timestamp: '6 hours ago',
    upvotes: 1560,
    downvotes: 30,
    comments: 420,
    awards: 3,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
  {
    id: '4',
    title: 'Viral content alert',
    content: 'This post has gone viral across multiple communities.',
    author: 'u/viral_poster',
    subreddit: 'r/viral',
    timestamp: '8 hours ago',
    upvotes: 3120,
    downvotes: 80,
    comments: 2100,
    awards: 22,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
];

const HiveSpherePopularPage = () => {
  const [posts, setPosts] = useState(mockPosts);
  const [sortBy, setSortBy] = useState<'hot' | 'top' | 'new' | 'rising'>('hot');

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

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="px-4 py-3 flex items-center">
            <h1 className="text-xl font-bold text-gray-900">Popular</h1>
            <div className="ml-4 flex items-center space-x-4">
              <span className="text-gray-500">•</span>
              <div className="flex space-x-2">
                {(['hot', 'top', 'new', 'rising'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={() => setSortBy(option)}
                    className={`px-3 py-1 rounded-full text-xs ${
                      sortBy === option
                        ? 'bg-gray-800 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        <div className="flex">
          {/* Main Content */}
          <main className="flex-1 min-w-0">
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
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </main>

          {/* Sidebar */}
          <aside className="w-80 ml-6 mt-4 hidden lg:block">
            <div className="bg-white rounded-lg shadow p-4 mb-4">
              <h3 className="font-bold text-gray-900 mb-3">Popular Communities</h3>
              <div className="space-y-3">
                {['r/popular', 'r/trending', 'r/viral', 'r/controversial', 'r/aww'].map((sub, index) => (
                  <div key={sub} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center mr-2">
                        <Users className="h-4 w-4 text-gray-600" />
                      </div>
                      <span className="font-medium text-gray-900">{sub}</span>
                    </div>
                    <span className="text-xs text-gray-500">{[245, 189, 312, 156, 203][index]}k</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-bold text-gray-900 mb-3">Trending Today</h3>
              <div className="space-y-3">
                {['AI breakthrough', 'New JavaScript framework', 'Quantum computing', 'Space exploration', 'Renewable energy'].map((topic, index) => (
                  <div key={topic} className="flex items-center">
                    <TrendingUp className="h-4 w-4 text-red-500 mr-2" />
                    <span className="text-sm text-gray-900">{topic}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default HiveSpherePopularPage;