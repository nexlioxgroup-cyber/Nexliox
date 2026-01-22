'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, BookOpen, Plus, Search, MoreHorizontal, TrendingUp, Award, Star, Hash, Eye, Calendar, User as UserIcon } from 'lucide-react';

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
    category: 'Technology',
    created: '2 years ago',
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
    category: 'Technology',
    created: '3 years ago',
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
    category: 'Design',
    created: '1 year ago',
  },
  {
    id: '4',
    name: 'Web Development',
    description: 'Everything about web development, from frontend to backend technologies.',
    members: 15600,
    posts: 4200,
    followers: 12400,
    isFollowing: true,
    isMember: true,
    icon: '🌐',
    category: 'Technology',
    created: '4 years ago',
  },
  {
    id: '5',
    name: 'Data Science',
    description: 'Discuss data analysis, visualization, and statistical modeling techniques.',
    members: 6800,
    posts: 1600,
    followers: 9800,
    isFollowing: false,
    isMember: false,
    icon: '📊',
    category: 'Science',
    created: '2 years ago',
  },
  {
    id: '6',
    name: 'Mobile Development',
    description: 'Talk about iOS, Android, and cross-platform mobile development.',
    members: 5400,
    posts: 1400,
    followers: 7600,
    isFollowing: false,
    isMember: false,
    icon: '📱',
    category: 'Technology',
    created: '1 year ago',
  },
];

const SpacesDiscoveryPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  // Mock categories
  const categories = ['All', 'Technology', 'Science', 'Design', 'Business', 'Education'];

  // Filter spaces based on search and category
  const filteredSpaces = mockSpaces.filter(space => {
    const matchesSearch = space.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          space.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || space.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Spaces Discovery</h1>
          <p className="text-gray-600 mt-2">Find and join spaces that match your interests</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 space-y-4 md:space-y-0">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search spaces..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            
            <div className="flex items-center space-x-4">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-4 py-2 ${viewMode === 'grid' ? 'bg-blue-100 text-blue-700' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                >
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-4 py-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-700' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                >
                  List
                </button>
              </div>
              
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center">
                <Plus className="h-4 w-4 mr-1" />
                Create Space
              </button>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Popular Categories</h2>
            <div className="flex flex-wrap gap-2">
              {categories.slice(1).map((category, index) => (
                <button
                  key={index}
                  onClick={() => setCategoryFilter(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium ${
                    categoryFilter === category
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSpaces.map((space) => (
                <div key={space.id} className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="text-4xl">{space.icon}</div>
                      <button className="p-1 text-gray-400 hover:text-gray-600">
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{space.name}</h3>
                    <p className="text-gray-600 text-sm mb-4">{space.description}</p>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center text-sm text-gray-500">
                        <Users className="h-4 w-4 mr-1" />
                        <span>{space.members.toLocaleString()} members</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        <span>{space.posts.toLocaleString()} posts</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500">
                        <span className="flex items-center">
                          <Hash className="h-3 w-3 mr-1" />
                          {space.category}
                        </span>
                        <span className="flex items-center mt-1">
                          <Calendar className="h-3 w-3 mr-1" />
                          {space.created}
                        </span>
                      </div>
                      <div className="flex space-x-2">
                        {space.isFollowing ? (
                          <button className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                            Following
                          </button>
                        ) : (
                          <button className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                            Follow
                          </button>
                        )}
                        {space.isMember ? (
                          <button className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                            Joined
                          </button>
                        ) : (
                          <button className="px-3 py-1 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
                            Join
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSpaces.map((space) => (
                <div key={space.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">{space.icon}</div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{space.name}</h3>
                      <p className="text-gray-600 text-sm">{space.description}</p>
                      <div className="flex items-center text-xs text-gray-500 mt-1">
                        <span className="flex items-center mr-3">
                          <Users className="h-3 w-3 mr-1" />
                          {space.members.toLocaleString()} members
                        </span>
                        <span className="flex items-center mr-3">
                          <MessageCircle className="h-3 w-3 mr-1" />
                          {space.posts.toLocaleString()} posts
                        </span>
                        <span className="flex items-center">
                          <Hash className="h-3 w-3 mr-1" />
                          {space.category}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">{space.followers.toLocaleString()} followers</div>
                      <div className="text-xs text-gray-500">{space.created}</div>
                    </div>
                    <div className="flex space-x-2">
                      {space.isFollowing ? (
                        <button className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                          Following
                        </button>
                      ) : (
                        <button className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                          Follow
                        </button>
                      )}
                      {space.isMember ? (
                        <button className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                          Joined
                        </button>
                      ) : (
                        <button className="px-3 py-1 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
                          Join
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Trending Spaces</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {mockSpaces.slice(0, 3).map((space) => (
              <div key={space.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <div className="text-2xl mr-3">{space.icon}</div>
                  <div>
                    <h3 className="font-medium text-gray-900">{space.name}</h3>
                    <p className="text-xs text-gray-500">{space.category}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3">{space.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-xs text-gray-500">
                    <Users className="h-3 w-3 mr-1" />
                    <span>{space.members.toLocaleString()} members</span>
                  </div>
                  <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                    Join
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpacesDiscoveryPage;