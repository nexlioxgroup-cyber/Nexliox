'use client';

import React from 'react';
import { Users, MessageCircle, BookOpen, Plus, Search, MoreHorizontal, TrendingUp, Award, Star } from 'lucide-react';

// Mock data for spaces
const mockSpaces = [
  {
    id: '1',
    name: 'React Developers',
    description: 'A space for React developers to discuss best practices, new features, and solve problems.',
    members: 12450,
    posts: 3200,
    followers: 8900,
    isFollowing: true,
    isMember: true,
    icon: '⚛️',
  },
  {
    id: '2',
    name: 'Machine Learning',
    description: 'Discuss the latest in machine learning, AI, and data science.',
    members: 8900,
    posts: 2100,
    followers: 15600,
    isFollowing: true,
    isMember: false,
    icon: '🤖',
  },
  {
    id: '3',
    name: 'UI/UX Design',
    description: 'A community for designers to share resources, critiques, and inspiration.',
    members: 7600,
    posts: 1800,
    followers: 11200,
    isFollowing: false,
    isMember: false,
    icon: '🎨',
  },
  {
    id: '4',
    name: 'Web Development',
    description: 'All things web development: HTML, CSS, JavaScript, frameworks, and tools.',
    members: 15600,
    posts: 4500,
    followers: 21000,
    isFollowing: true,
    isMember: true,
    icon: '🌐',
  },
];

const SpacesPage = () => {
  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Spaces</h1>
        <p className="text-gray-600">Join spaces related to your interests</p>
      </div>

      {/* Search and Create Space */}
      <div className="flex items-center mb-6 space-x-4">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search spaces..."
            className="w-full bg-gray-100 text-gray-900 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
          />
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>
        <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full">
          <Plus className="h-5 w-5 mr-1" />
          <span>Create Space</span>
        </button>
      </div>

      {/* Spaces Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mockSpaces.map(space => (
          <div key={space.id} className="bg-white border border-gray-300 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <div className="text-2xl">{space.icon}</div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900">{space.name}</h3>
                  <p className="text-gray-600 text-sm mt-1">{space.description}</p>
                  <div className="flex items-center text-xs text-gray-500 mt-2 space-x-4">
                    <span className="flex items-center">
                      <Users className="h-3 w-3 mr-1" />
                      {space.members.toLocaleString()} members
                    </span>
                    <span className="flex items-center">
                      <MessageCircle className="h-3 w-3 mr-1" />
                      {space.posts.toLocaleString()} posts
                    </span>
                    <span className="flex items-center">
                      <Star className="h-3 w-3 mr-1" />
                      {space.followers.toLocaleString()} followers
                    </span>
                  </div>
                </div>
              </div>
              <button className="p-1 hover:bg-gray-100 rounded">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
            
            <div className="flex space-x-2 mt-4">
              {space.isMember ? (
                <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium">
                  View Space
                </button>
              ) : (
                <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium">
                  Join Space
                </button>
              )}
              <button className={`px-4 py-2 rounded-full text-sm font-medium ${
                space.isFollowing 
                  ? 'bg-gray-200 text-gray-700' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}>
                {space.isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button */}
      <div className="mt-8 flex justify-center">
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Load More Spaces
        </button>
      </div>
    </div>
  );
};

export default SpacesPage;