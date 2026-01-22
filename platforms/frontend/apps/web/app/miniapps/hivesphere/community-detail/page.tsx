'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, TrendingUp, Star, Share2, Heart, Settings, MoreHorizontal, Plus, Search, Filter, Calendar, User, Bell } from 'lucide-react';

const HiveSphereCommunityDetailPage = () => {
  const [isJoined, setIsJoined] = useState(true);
  const [isFavorite, setIsFavorite] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');
  const [postsFilter, setPostsFilter] = useState('all');
  
  // Mock community data
  const community = {
    id: 1,
    name: 'Tech Enthusiasts',
    description: 'A community for discussing the latest in technology and innovation',
    members: 12450,
    posts: 342,
    category: 'Technology',
    coverImage: 'https://via.placeholder.com/1200x300/3b82f6/ffffff?text=Tech+Community',
    avatar: 'https://via.placeholder.com/100x100/3b82f6/ffffff?text=TE',
    isVerified: true,
    createdAt: 'January 2022',
    rules: [
      'Be respectful to all members',
      'No spam or self-promotion',
      'Share only relevant content',
      'Follow community guidelines'
    ]
  };

  // Mock posts data
  const posts = [
    {
      id: 1,
      author: 'Alex Johnson',
      avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=AJ',
      time: '2 hours ago',
      content: 'Just tried out the new React 18 features. The concurrent rendering capabilities are impressive! What are your thoughts?',
      likes: 24,
      comments: 8,
      shares: 3,
      isLiked: false,
      isBookmarked: false
    },
    {
      id: 2,
      author: 'Sam Smith',
      avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=SS',
      time: '5 hours ago',
      content: 'Check out this amazing new library for state management in React. It simplifies complex state handling significantly.',
      likes: 42,
      comments: 12,
      shares: 7,
      isLiked: true,
      isBookmarked: true
    },
    {
      id: 3,
      author: 'Taylor Brown',
      avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=TB',
      time: '1 day ago',
      content: 'The future of web development looks bright with all these new tools and frameworks emerging. Excited to see what comes next!',
      likes: 18,
      comments: 5,
      shares: 2,
      isLiked: false,
      isBookmarked: false
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cover Image */}
      <div className="h-64 overflow-hidden">
        <img 
          src={community.coverImage} 
          alt={community.name} 
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="max-w-7xl mx-auto px-6 -mt-16 relative z-10">
        {/* Community Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between">
          <div className="flex items-end space-x-6">
            <img 
              src={community.avatar} 
              alt={community.name} 
              className="w-32 h-32 rounded-xl border-4 border-white shadow-lg"
            />
            <div className="pb-4">
              <div className="flex items-center space-x-2">
                <h1 className="text-3xl font-bold text-white">{community.name}</h1>
                {community.isVerified && (
                  <Star className="w-6 h-6 text-yellow-400 fill-current" />
                )}
              </div>
              <p className="text-gray-200 mt-1">{community.description}</p>
              <div className="flex items-center space-x-4 mt-2 text-gray-200">
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  <span>{community.members.toLocaleString()} members</span>
                </div>
                <div className="flex items-center">
                  <MessageCircle className="w-4 h-4 mr-1" />
                  <span>{community.posts} posts</span>
                </div>
                <span>•</span>
                <span>{community.category}</span>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-3 pb-4">
            <button 
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border ${
                isJoined 
                  ? 'border-gray-300 bg-gray-100 text-gray-700' 
                  : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
              }`}
              onClick={() => setIsJoined(!isJoined)}
            >
              {isJoined ? 'Joined' : 'Join'}
            </button>
            <button 
              className={`p-2 rounded-lg border ${
                isFavorite 
                  ? 'border-red-500 bg-red-50 text-red-500' 
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
              onClick={() => setIsFavorite(!isFavorite)}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button className="p-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50">
              <Share2 className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Community Tabs */}
        <div className="mt-6 border-b border-gray-200">
          <nav className="flex space-x-8">
            {['posts', 'members', 'events', 'settings'].map((tab) => (
              <button
                key={tab}
                className={`py-3 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
        
        {/* Community Content */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Posts Filter */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex space-x-2">
                {['all', 'popular', 'recent'].map((filter) => (
                  <button
                    key={filter}
                    className={`px-4 py-2 rounded-lg text-sm ${
                      postsFilter === filter
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setPostsFilter(filter)}
                  >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </button>
                ))}
              </div>
              <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                <Plus className="w-4 h-4" />
                <span>New Post</span>
              </button>
            </div>
            
            {/* Posts List */}
            <div className="space-y-6">
              {posts.map((post) => (
                <div key={post.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex items-start space-x-4">
                    <img 
                      src={post.avatar} 
                      alt={post.author} 
                      className="w-10 h-10 rounded-full"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <div>
                          <h4 className="font-medium">{post.author}</h4>
                          <p className="text-gray-500 text-sm">{post.time}</p>
                        </div>
                        <button className="p-1 rounded-full hover:bg-gray-100">
                          <MoreHorizontal className="w-5 h-5 text-gray-500" />
                        </button>
                      </div>
                      
                      <p className="mt-3 text-gray-800">{post.content}</p>
                      
                      <div className="flex items-center space-x-6 mt-4 text-gray-500">
                        <button 
                          className={`flex items-center space-x-1 ${
                            post.isLiked ? 'text-red-500' : 'hover:text-red-500'
                          }`}
                          onClick={() => {}}
                        >
                          <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-current' : ''}`} />
                          <span>{post.likes}</span>
                        </button>
                        <button className="flex items-center space-x-1 hover:text-blue-500">
                          <MessageCircle className="w-4 h-4" />
                          <span>{post.comments}</span>
                        </button>
                        <button className="flex items-center space-x-1 hover:text-green-500">
                          <Share2 className="w-4 h-4" />
                          <span>{post.shares}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            {/* Community Stats */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="font-semibold mb-4">Community Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Members</span>
                  <span className="font-medium">{community.members.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Posts</span>
                  <span className="font-medium">{community.posts}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Online now</span>
                  <span className="font-medium">1,245</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Created</span>
                  <span className="font-medium">{community.createdAt}</span>
                </div>
              </div>
            </div>
            
            {/* Community Rules */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="font-semibold mb-4">Community Rules</h3>
              <ul className="space-y-2">
                {community.rules.map((rule, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    <span className="text-gray-700 text-sm">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Admin Actions */}
            {isJoined && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="font-semibold mb-4">Admin Actions</h3>
                <div className="space-y-2">
                  <button className="w-full flex items-center space-x-2 p-2 text-left hover:bg-gray-50 rounded-lg">
                    <Settings className="w-4 h-4" />
                    <span>Manage Community</span>
                  </button>
                  <button className="w-full flex items-center space-x-2 p-2 text-left hover:bg-gray-50 rounded-lg">
                    <Bell className="w-4 h-4" />
                    <span>Notification Settings</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HiveSphereCommunityDetailPage;