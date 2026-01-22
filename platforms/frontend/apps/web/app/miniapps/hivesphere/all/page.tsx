'use client';

import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share, Bookmark, User, Users, TrendingUp, Clock, ChevronUp, ChevronDown, MoreHorizontal } from 'lucide-react';

// Mock data for posts from all communities
const mockPosts = [
  {
    id: '1',
    title: 'Global discussion - Climate change solutions',
    content: 'What are your thoughts on the latest climate change solutions?',
    author: 'u/environmentalist',
    subreddit: 'r/environment',
    timestamp: '1 hour ago',
    upvotes: 345,
    downvotes: 23,
    comments: 120,
    awards: 5,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
  {
    id: '2',
    title: 'Tech news - New AI model announced',
    content: 'The latest AI model shows promising results in natural language understanding.',
    author: 'u/tech_news',
    subreddit: 'r/technology',
    timestamp: '2 hours ago',
    upvotes: 289,
    downvotes: 15,
    comments: 98,
    awards: 3,
    isUpvoted: true,
    isDownvoted: false,
    isSaved: true,
  },
  {
    id: '3',
    title: 'Health update - New study on exercise benefits',
    content: 'A new study reveals the long-term benefits of regular exercise.',
    author: 'u/health_researcher',
    subreddit: 'r/health',
    timestamp: '3 hours ago',
    upvotes: 198,
    downvotes: 8,
    comments: 76,
    awards: 2,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
  {
    id: '4',
    title: 'Science breakthrough - Quantum computing advance',
    content: 'Scientists achieve new milestone in quantum computing stability.',
    author: 'u/science_writer',
    subreddit: 'r/science',
    timestamp: '4 hours ago',
    upvotes: 420,
    downvotes: 12,
    comments: 156,
    awards: 7,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
  {
    id: '5',
    title: 'Programming challenge - Weekly coding problem',
    content: 'This week\'s challenge involves algorithms and data structures.',
    author: 'u/coding_guru',
    subreddit: 'r/programming',
    timestamp: '5 hours ago',
    upvotes: 156,
    downvotes: 5,
    comments: 67,
    awards: 1,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
];

const HiveSphereAllPage = () => {
  const [posts, setPosts] = useState(mockPosts);
  const [sortBy, setSortBy] = useState<'hot' | 'top' | 'new' | 'rising'>('hot');
  const [filter, setFilter] = useState<'all' | 'images' | 'videos' | 'text'>('all');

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
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">All</h1>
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
            <div className="flex space-x-2">
              {(['all', 'images', 'videos', 'text'] as const).map((option) => (
                <button
                  key={option}
                  onClick={() => setFilter(option)}
                  className={`px-3 py-1 rounded-full text-xs ${
                    filter === option
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </button>
              ))}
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
              <h3 className="font-bold text-gray-900 mb-3">All Communities</h3>
              <div className="space-y-3">
                {['r/all', 'r/popular', 'r/environment', 'r/technology', 'r/health', 'r/science', 'r/programming'].map((sub, index) => (
                  <div key={sub} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center mr-2">
                        <Users className="h-4 w-4 text-gray-600" />
                      </div>
                      <span className="font-medium text-gray-900">{sub}</span>
                    </div>
                    <span className="text-xs text-gray-500">{[1245, 234, 56, 78, 34, 89, 123][index]}k</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-bold text-gray-900 mb-3">Trending Topics</h3>
              <div className="space-y-3">
                {['Global Warming', 'AI Breakthrough', 'Quantum Computing', 'Renewable Energy', 'Health Tech'].map((topic, index) => (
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

export default HiveSphereAllPage;