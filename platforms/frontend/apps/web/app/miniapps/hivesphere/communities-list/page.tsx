'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, TrendingUp, Star, Search, Plus, Filter, Heart, Share2, MoreHorizontal } from 'lucide-react';

const HiveSphereCommunitiesListPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  
  // Mock data for communities
  const communities = [
    {
      id: 1,
      name: 'Tech Enthusiasts',
      description: 'A community for discussing the latest in technology and innovation',
      members: 12450,
      posts: 342,
      category: 'Technology',
      isJoined: true,
      isFavorite: true,
      coverImage: 'https://via.placeholder.com/800x200/3b82f6/ffffff?text=Tech+Community',
      avatar: 'https://via.placeholder.com/50x50/3b82f6/ffffff?text=TE',
    },
    {
      id: 2,
      name: 'Creative Writers',
      description: 'Share your stories, poems, and creative writing with fellow authors',
      members: 8750,
      posts: 210,
      category: 'Arts',
      isJoined: false,
      isFavorite: false,
      coverImage: 'https://via.placeholder.com/800x200/ef4444/ffffff?text=Writing+Community',
      avatar: 'https://via.placeholder.com/50x50/ef4444/ffffff?text=CW',
    },
    {
      id: 3,
      name: 'Fitness & Health',
      description: 'Achieve your fitness goals with our supportive community',
      members: 15600,
      posts: 521,
      category: 'Health',
      isJoined: true,
      isFavorite: false,
      coverImage: 'https://via.placeholder.com/800x200/10b981/ffffff?text=Fitness+Community',
      avatar: 'https://via.placeholder.com/50x50/10b981/ffffff?text=FH',
    },
    {
      id: 4,
      name: 'Photography Lovers',
      description: 'Share your best shots and learn from other photographers',
      members: 9300,
      posts: 412,
      category: 'Arts',
      isJoined: false,
      isFavorite: true,
      coverImage: 'https://via.placeholder.com/800x200/f59e0b/ffffff?text=Photo+Community',
      avatar: 'https://via.placeholder.com/50x50/f59e0b/ffffff?text=PL',
    },
    {
      id: 5,
      name: 'Gaming Universe',
      description: 'All things gaming - reviews, tips, and discussions',
      members: 22100,
      posts: 789,
      category: 'Entertainment',
      isJoined: true,
      isFavorite: false,
      coverImage: 'https://via.placeholder.com/800x200/8b5cf6/ffffff?text=Gaming+Community',
      avatar: 'https://via.placeholder.com/50x50/8b5cf6/ffffff?text=GU',
    },
    {
      id: 6,
      name: 'Cooking Masters',
      description: 'Share recipes, cooking tips, and food experiences',
      members: 11200,
      posts: 356,
      category: 'Lifestyle',
      isJoined: false,
      isFavorite: false,
      coverImage: 'https://via.placeholder.com/800x200/ec4899/ffffff?text=Cooking+Community',
      avatar: 'https://via.placeholder.com/50x50/ec4899/ffffff?text=CM',
    },
  ];

  const categories = ['all', 'Technology', 'Arts', 'Health', 'Entertainment', 'Lifestyle'];

  const filteredCommunities = communities.filter(community => {
    const matchesSearch = community.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          community.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || community.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Communities</h1>
            <p className="text-gray-600 mt-2">Discover and join communities that interest you</p>
          </div>
          <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus className="w-4 h-4" />
            <span>Create Community</span>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search communities..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex space-x-3">
              <select 
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
              <button className="flex items-center space-x-1 border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50">
                <Filter className="w-4 h-4" />
                <span>More Filters</span>
              </button>
            </div>
          </div>
        </div>

        {/* Communities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCommunities.map((community) => (
            <div key={community.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
              {/* Cover Image */}
              <div className="h-32 overflow-hidden">
                <img 
                  src={community.coverImage} 
                  alt={community.name} 
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Community Info */}
              <div className="p-5">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={community.avatar} 
                      alt={community.name} 
                      className="w-12 h-12 rounded-full border-2 border-white -mt-8"
                    />
                    <div>
                      <h3 className="font-semibold text-lg">{community.name}</h3>
                      <p className="text-gray-500 text-sm">{community.category}</p>
                    </div>
                  </div>
                  <button className="p-1.5 rounded-full hover:bg-gray-100">
                    <MoreHorizontal className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
                
                <p className="text-gray-600 mt-3 text-sm">{community.description}</p>
                
                <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      <span>{community.members.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      <span>{community.posts}</span>
                    </div>
                  </div>
                  
                  <button 
                    className={`p-1 ${community.isFavorite ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                    onClick={() => {}}
                  >
                    <Heart className={`w-5 h-5 ${community.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                </div>
                
                <div className="mt-4 flex space-x-2">
                  <button 
                    className={`flex-1 py-2 rounded-lg border ${
                      community.isJoined 
                        ? 'border-gray-300 bg-gray-100 text-gray-700' 
                        : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                    onClick={() => {}}
                  >
                    {community.isJoined ? 'Joined' : 'Join'}
                  </button>
                  <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HiveSphereCommunitiesListPage;