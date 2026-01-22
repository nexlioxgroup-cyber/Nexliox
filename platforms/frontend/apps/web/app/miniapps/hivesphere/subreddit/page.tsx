'use client';

import React, { useState } from 'react';
import { MessageCircle, ArrowUp, ArrowDown, Share, Bookmark, MoreHorizontal, User, Award, Eye, Clock, Users, TrendingUp, Bell, Shield, Link } from 'lucide-react';

// Mock data for subreddit
const mockSubreddit = {
  name: 'technology',
  title: 'r/technology',
  description: 'A community for discussing technology news, innovations, and developments.',
  members: 5423000,
  activeUsers: 18500,
  isSubscribed: false,
  isPremium: false,
  icon: 'https://via.placeholder.com/100x100/6366f1/ffffff?text=T',
  banner: 'https://via.placeholder.com/1200x300/8b5cf6/ffffff?text=Technology+Banner',
  created: '2008-06-15',
  rules: [
    { id: 1, title: 'No personal attacks', description: 'Keep discussions civil and respectful' },
    { id: 2, title: 'No spam', description: 'Don\'t post promotional content' },
    { id: 3, title: 'Stay on topic', description: 'Keep posts relevant to technology' }
  ]
};

// Mock data for posts in the subreddit
const mockPosts = [
  {
    id: '1',
    title: 'New breakthrough in quantum computing announced by major tech company',
    author: 'u/tech_news',
    upvotes: 4500,
    comments: 890,
    awards: 25,
    timestamp: '2 hours ago',
    content: 'Major announcement today about quantum supremacy...',
    userVote: null,
  },
  {
    id: '2',
    title: 'Open source project reaches 10,000 GitHub stars in record time',
    author: 'u/open_source_dev',
    upvotes: 3200,
    comments: 420,
    awards: 12,
    timestamp: '5 hours ago',
    content: 'The open source project has gained significant traction in the developer community.',
    userVote: 'up',
  },
  {
    id: '3',
    title: 'New JavaScript framework promises 5x faster rendering',
    author: 'u/js_dev',
    upvotes: 2800,
    comments: 650,
    awards: 8,
    timestamp: '8 hours ago',
    content: 'A new JavaScript framework has been released with impressive performance benchmarks.',
    userVote: null,
  }
];

const SubredditPage = () => {
  const [subreddit] = useState(mockSubreddit);
  const [posts] = useState(mockPosts);
  const [sortBy, setSortBy] = useState('hot');
  const [isSubscribed, setIsSubscribed] = useState(subreddit.isSubscribed);

  const handleSubscribe = () => {
    setIsSubscribed(!isSubscribed);
  };

  const handleVote = (postId: string, voteType: 'up' | 'down') => {
    // Update the post with the new vote
    // Implementation would go here
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Subreddit Header */}
      <div className="relative">
        <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600 w-full"></div>
        <div className="absolute -bottom-16 left-6">
          <img 
            src={subreddit.icon} 
            alt={subreddit.name}
            className="w-32 h-32 rounded-full border-4 border-white"
          />
        </div>
      </div>
      
      <div className="ml-40 pb-4">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-bold">{subreddit.title}</h1>
            <p className="text-gray-600">{subreddit.description}</p>
          </div>
          <button 
            onClick={handleSubscribe}
            className={`px-6 py-2 rounded-full font-medium ${
              isSubscribed 
                ? 'bg-gray-200 text-gray-900 hover:bg-gray-300' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isSubscribed ? 'Joined' : 'Join'}
          </button>
        </div>
        
        <div className="flex text-sm text-gray-600 mt-2">
          <span className="flex items-center mr-4">
            <Users className="h-4 w-4 mr-1" />
            {subreddit.members.toLocaleString()} members
          </span>
          <span className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
            {subreddit.activeUsers.toLocaleString()} online
          </span>
        </div>
      </div>
      
      {/* Subreddit Tabs */}
      <div className="border-b border-gray-300 mt-16">
        <div className="flex space-x-8">
          <button className="pb-3 px-1 border-b-2 border-gray-900 font-medium text-gray-900">
            Posts
          </button>
          <button className="pb-3 px-1 text-gray-500 hover:text-gray-700">
            About
          </button>
        </div>
      </div>
      
      {/* Sort Options */}
      <div className="flex justify-between items-center py-3 border-b border-gray-300">
        <div className="flex space-x-2">
          {['hot', 'new', 'top', 'rising'].map((option) => (
            <button
              key={option}
              onClick={() => setSortBy(option)}
              className={`px-3 py-1 rounded-full text-sm ${
                sortBy === option
                  ? 'bg-gray-200 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </button>
          ))}
        </div>
      </div>
      
      {/* Posts List */}
      <div className="space-y-4 mt-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-white rounded-lg border border-gray-300 overflow-hidden">
            <div className="flex">
              {/* Voting Section */}
              <div className="flex flex-col items-center p-2 bg-gray-50">
                <button 
                  onClick={() => handleVote(post.id, 'up')}
                  className={`p-1 rounded ${
                    post.userVote === 'up' 
                      ? 'text-orange-500' 
                      : 'text-gray-400 hover:text-orange-500'
                  }`}
                >
                  <ArrowUp className="h-6 w-6" />
                </button>
                <span className={`text-sm font-medium ${
                  post.userVote === 'up' ? 'text-orange-500' : 
                  post.userVote === 'down' ? 'text-blue-500' : 'text-gray-700'
                }`}>
                  {post.upvotes.toLocaleString()}
                </span>
                <button 
                  onClick={() => handleVote(post.id, 'down')}
                  className={`p-1 rounded ${
                    post.userVote === 'down' 
                      ? 'text-blue-500' 
                      : 'text-gray-400 hover:text-blue-500'
                  }`}
                >
                  <ArrowDown className="h-6 w-6" />
                </button>
              </div>

              {/* Post Content */}
              <div className="flex-1 p-3">
                <div className="flex items-center text-sm text-gray-500 mb-1">
                  <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                    {subreddit.title}
                  </span>
                  <span className="mx-1">•</span>
                  <span>Posted by</span>
                  <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
                    {post.author}
                  </span>
                  <span className="mx-1">{post.timestamp}</span>
                  {post.awards > 0 && (
                    <>
                      <span className="mx-1">•</span>
                      <div className="flex items-center">
                        <Award className="h-4 w-4 text-yellow-500" />
                        <span className="ml-1">{post.awards}</span>
                      </div>
                    </>
                  )}
                </div>
                
                <h3 className="text-lg font-medium text-gray-900 mb-2">{post.title}</h3>
                
                {post.content && (
                  <p className="text-gray-700 mb-3">{post.content}</p>
                )}
                
                <div className="flex items-center space-x-4 text-gray-500">
                  <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                    <MessageCircle className="h-5 w-5" />
                    <span>{post.comments} comments</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                    <Share className="h-5 w-5" />
                    <span>Share</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                    <Bookmark className="h-5 w-5" />
                    <span>Save</span>
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SubredditPage;