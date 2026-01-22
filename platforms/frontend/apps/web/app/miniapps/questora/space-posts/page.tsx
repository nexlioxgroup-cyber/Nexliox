'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, BookOpen, Plus, Search, MoreHorizontal, TrendingUp, Award, Star, Hash, Eye, Calendar, User as UserIcon, ThumbsUp, Share, Bookmark, Filter } from 'lucide-react';

// Mock data for the space
const mockSpace = {
  id: '1',
  name: 'React Developers',
  description: 'A space for React developers to discuss best practices, new features, and solve problems.',
  members: 12450,
  posts: 3200,
  followers: 8900,
  isFollowing: true,
  isMember: true,
  isModerator: false,
  icon: '⚛️',
  category: 'Technology',
  created: '2 years ago',
};

// Mock data for posts in the space
const mockPosts = [
  {
    id: '1',
    author: 'React Developer',
    title: 'What are the best practices for React performance optimization?',
    content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance...',
    upvotes: 245,
    comments: 12,
    timestamp: '5 hours ago',
    isFollowing: true,
    tags: ['React', 'Performance', 'Optimization'],
  },
  {
    id: '2',
    author: 'Frontend Expert',
    title: 'How to optimize React component rendering?',
    content: 'I\'m working on a large React application and experiencing performance issues...',
    upvotes: 189,
    comments: 8,
    timestamp: '2 hours ago',
    isFollowing: true,
    tags: ['React', 'Rendering', 'Performance'],
  },
  {
    id: '3',
    author: 'React Specialist',
    title: 'React.memo vs useMemo vs useCallback - when to use each?',
    content: 'I\'m confused about when to use React.memo, useMemo, and useCallback...',
    upvotes: 156,
    comments: 15,
    timestamp: '1 day ago',
    isFollowing: false,
    tags: ['React', 'Hooks', 'Performance'],
  },
  {
    id: '4',
    author: 'Senior React Dev',
    title: 'New features in React 18',
    content: 'React 18 introduces several new features that can help improve your application...',
    upvotes: 320,
    comments: 24,
    timestamp: '2 days ago',
    isFollowing: true,
    tags: ['React', 'React18', 'Features'],
  },
  {
    id: '5',
    author: 'React Core Team',
    title: 'Future of React and upcoming changes',
    content: 'We wanted to share our vision for the future of React and what changes are coming...',
    upvotes: 420,
    comments: 32,
    timestamp: '3 days ago',
    isFollowing: true,
    tags: ['React', 'Future', 'Roadmap'],
  },
];

const SpacePostsPage = () => {
  const [posts, setPosts] = useState(mockPosts);
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter and sort posts based on user selection
  const filteredPosts = posts
    .filter(post => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'following') return post.isFollowing;
      return true;
    })
    .filter(post => {
      if (!searchQuery) return true;
      return (
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author.toLowerCase().includes(searchQuery.toLowerCase())
      );
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        // In a real app, we would sort by timestamp
        return 0;
      } else if (sortBy === 'mostUpvoted') {
        return b.upvotes - a.upvotes;
      } else if (sortBy === 'mostCommented') {
        return b.comments - a.comments;
      }
      return 0;
    });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Space Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="text-5xl">{mockSpace.icon}</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{mockSpace.name}</h1>
              <p className="text-gray-600">{mockSpace.description}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Space Info</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Members</span>
                  <span className="font-medium">{mockSpace.members.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Posts</span>
                  <span className="font-medium">{mockSpace.posts.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Followers</span>
                  <span className="font-medium">{mockSpace.followers.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Popular Tags</h2>
              <div className="flex flex-wrap gap-2">
                {['React', 'Performance', 'Hooks', 'Components', 'State', 'Context', 'Redux'].map((tag, index) => (
                  <button
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full hover:bg-blue-200"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 space-y-4 md:space-y-0">
                <div className="relative flex-1 max-w-md">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search posts..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                </div>
                
                <div className="flex space-x-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="newest">Newest</option>
                    <option value="mostUpvoted">Most Upvoted</option>
                    <option value="mostCommented">Most Commented</option>
                  </select>
                  
                  <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg flex items-center">
                    <Filter className="h-4 w-4 mr-1" />
                    Filters
                  </button>
                  
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center">
                    <Plus className="h-4 w-4 mr-1" />
                    Create Post
                  </button>
                </div>
              </div>

              <div className="flex space-x-4 mb-6 border-b border-gray-200">
                <button
                  onClick={() => setActiveFilter('all')}
                  className={`pb-3 px-1 font-medium ${
                    activeFilter === 'all'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  All Posts
                </button>
                <button
                  onClick={() => setActiveFilter('following')}
                  className={`pb-3 px-1 font-medium ${
                    activeFilter === 'following'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Following
                </button>
              </div>

              <div className="space-y-6">
                {filteredPosts.map((post) => (
                  <div key={post.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                    <div className="flex items-center space-x-2 mb-2">
                      <UserIcon className="h-5 w-5 text-gray-400" />
                      <span className="font-semibold text-gray-900">{post.author}</span>
                      <span className="text-gray-500">·</span>
                      <span className="text-gray-500 text-sm">{post.timestamp}</span>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-900 mb-2">{post.title}</h3>
                    <p className="text-gray-700 mb-4">{post.content}</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.tags.map((tag, index) => (
                        <span key={index} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center space-x-6 text-gray-500">
                      <button className="flex items-center space-x-1 hover:text-blue-600">
                        <ThumbsUp className="h-5 w-5" />
                        <span>{post.upvotes}</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:text-blue-600">
                        <MessageCircle className="h-5 w-5" />
                        <span>{post.comments} comments</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:text-blue-600">
                        <Share className="h-5 w-5" />
                        <span>Share</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:text-blue-600">
                        <Bookmark className="h-5 w-5" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 flex justify-center">
                <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50">
                  Load More Posts
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpacePostsPage;