'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, BookOpen, Plus, Search, MoreHorizontal, TrendingUp, Award, Star, Hash, Eye, Calendar, User as UserIcon, ThumbsUp, Share, Bookmark } from 'lucide-react';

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
  admins: [
    { id: '1', name: 'React Core Team', role: 'Admin' },
    { id: '2', name: 'Senior React Dev', role: 'Moderator' },
  ],
};

// Mock data for recent posts in the space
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
  },
];

const SpaceHomePage = () => {
  const [isFollowing, setIsFollowing] = useState(mockSpace.isFollowing);
  const [isMember, setIsMember] = useState(mockSpace.isMember);
  const [activeTab, setActiveTab] = useState('posts');

  const handleFollowToggle = () => {
    setIsFollowing(!isFollowing);
  };

  const handleJoinToggle = () => {
    setIsMember(!isMember);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Space Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div className="text-5xl">{mockSpace.icon}</div>
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{mockSpace.name}</h1>
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                    {mockSpace.category}
                  </span>
                </div>
                <p className="text-gray-700 mb-4 max-w-2xl">{mockSpace.description}</p>
                <div className="flex items-center space-x-6 text-sm text-gray-500">
                  <span className="flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>{mockSpace.members.toLocaleString()} members</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <MessageCircle className="h-4 w-4" />
                    <span>{mockSpace.posts.toLocaleString()} posts</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <BookOpen className="h-4 w-4" />
                    <span>{mockSpace.followers.toLocaleString()} followers</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>Created {mockSpace.created}</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end space-y-2">
              <div className="flex space-x-2">
                {isMember ? (
                  <button 
                    onClick={handleJoinToggle}
                    className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200"
                  >
                    Joined
                  </button>
                ) : (
                  <button 
                    onClick={handleJoinToggle}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                  >
                    Join Space
                  </button>
                )}
                {isFollowing ? (
                  <button 
                    onClick={handleFollowToggle}
                    className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200"
                  >
                    Following
                  </button>
                ) : (
                  <button 
                    onClick={handleFollowToggle}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
                  >
                    Follow
                  </button>
                )}
              </div>
              <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 flex items-center">
                <Share className="h-4 w-4 mr-2" />
                Share
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('posts')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'posts'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Posts
              </button>
              <button
                onClick={() => setActiveTab('members')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'members'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Members
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'about'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                About
              </button>
              {mockSpace.isModerator && (
                <button
                  onClick={() => setActiveTab('moderation')}
                  className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                    activeTab === 'moderation'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Moderation
                </button>
              )}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'posts' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Recent Posts</h2>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center">
                    <Plus className="h-4 w-4 mr-1" />
                    Create Post
                  </button>
                </div>
                
                <div className="space-y-6">
                  {mockPosts.map((post) => (
                    <div key={post.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <UserIcon className="h-5 w-5 text-gray-400" />
                        <span className="font-semibold text-gray-900">{post.author}</span>
                        <span className="text-gray-500">·</span>
                        <span className="text-gray-500 text-sm">{post.timestamp}</span>
                      </div>
                      <h3 className="font-semibold text-lg text-gray-900 mb-2">{post.title}</h3>
                      <p className="text-gray-700 mb-4">{post.content}</p>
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
              </div>
            )}

            {activeTab === 'members' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Space Members</h2>
                <div className="space-y-4">
                  {mockSpace.admins.map((admin) => (
                    <div key={admin.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                        <div>
                          <h3 className="font-medium text-gray-900">{admin.name}</h3>
                          <p className="text-sm text-gray-500">{admin.role}</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
                        Message
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'about' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">About {mockSpace.name}</h2>
                <div className="prose max-w-none">
                  <p className="text-gray-700 mb-4">
                    {mockSpace.description}
                  </p>
                  <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-3">Space Guidelines</h3>
                  <ul className="list-disc pl-5 space-y-2 text-gray-700">
                    <li>Be respectful and constructive in all discussions</li>
                    <li>Share relevant and high-quality content</li>
                    <li>No spam or promotional content</li>
                    <li>Follow the community code of conduct</li>
                    <li>Report inappropriate content when necessary</li>
                  </ul>
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Admins</h3>
                    <div className="flex flex-wrap gap-2">
                      {mockSpace.admins.map((admin) => (
                        <span key={admin.id} className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                          {admin.name} ({admin.role})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'moderation' && mockSpace.isModerator && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Moderation Dashboard</h2>
                <p className="text-gray-600">This section would contain moderation tools for space administrators.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpaceHomePage;