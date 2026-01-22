'use client';

import React, { useState } from 'react';
import { Search, Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, Clock, Users, Music, Gamepad2, Lightbulb, Film, Heart, Filter } from 'lucide-react';

// Mock data for search results
const mockSearchResults = [
  {
    id: '1',
    title: 'How to Build a Modern Web Application with Next.js 14',
    channel: 'Web Dev Pro',
    views: '1.2M',
    timestamp: '2 days ago',
    duration: '25:42',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=Web+App+Tutorial',
    channelAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=WD',
    category: 'Programming',
  },
  {
    id: '2',
    title: 'Top 10 JavaScript Tips Every Developer Should Know',
    channel: 'Code Master',
    views: '2.1M',
    timestamp: '3 days ago',
    duration: '15:42',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=JS+Tips',
    channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=CM',
    category: 'Programming',
  },
  {
    id: '3',
    title: 'Building a Full Stack Application with Next.js 14',
    channel: 'Next.js Pro',
    views: '1.8M',
    timestamp: '1 week ago',
    duration: '28:15',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=Full+Stack',
    channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=NJ',
    category: 'Programming',
  },
  {
    id: '4',
    title: 'Advanced React Patterns and Techniques',
    channel: 'React Wizard',
    views: '950K',
    timestamp: '5 days ago',
    duration: '22:30',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=React+Patterns',
    channelAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=RW',
    category: 'Programming',
  },
  {
    id: '5',
    title: 'Complete Guide to TypeScript in 2024',
    channel: 'TypeScript Guru',
    views: '1.5M',
    timestamp: '2 days ago',
    duration: '35:20',
    thumbnail: 'https://via.placeholder.com/320x180/f97316/ffffff?text=TS+Guide',
    channelAvatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=TG',
    category: 'Programming',
  },
  {
    id: '6',
    title: 'CSS Grid vs Flexbox: Complete Comparison',
    channel: 'CSS Expert',
    views: '720K',
    timestamp: '4 days ago',
    duration: '18:45',
    thumbnail: 'https://via.placeholder.com/320x180/06b6d4/ffffff?text=CSS+Comparison',
    channelAvatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=CE',
    category: 'Programming',
  },
  {
    id: '7',
    title: 'State Management in React: Complete Guide',
    channel: 'React Master',
    views: '1.3M',
    timestamp: '6 days ago',
    duration: '25:10',
    thumbnail: 'https://via.placeholder.com/320x180/ec4899/ffffff?text=State+Mgmt',
    channelAvatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=RM',
    category: 'Programming',
  },
  {
    id: '8',
    title: 'Building a Real-time Chat App with WebSockets',
    channel: 'Web Dev Simplified',
    views: '543K',
    timestamp: '4 days ago',
    duration: '22:45',
    thumbnail: 'https://via.placeholder.com/320x180/a855f7/ffffff?text=WebSockets',
    channelAvatar: 'https://via.placeholder.com/40x40/a855f7/ffffff?text=WD',
    category: 'Programming',
  },
];

const categories = [
  { name: 'All', icon: Lightbulb },
  { name: 'Music', icon: Music },
  { name: 'Gaming', icon: Gamepad2 },
  { name: 'News', icon: Lightbulb },
  { name: 'Movies', icon: Film },
  { name: 'Sports', icon: Users },
  { name: 'Learning', icon: Lightbulb },
  { name: 'Fashion', icon: Heart },
  { name: 'Podcasts', icon: Clock },
];

const StreamSphereSearchResultsPage = () => {
  const [results] = useState(mockSearchResults);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('Next.js tutorial');
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would trigger the search
    console.log('Searching for:', searchQuery);
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      {/* Search Header */}
      <div className="mb-6">
        <form onSubmit={handleSearch} className="flex">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos..."
              className="w-full bg-gray-800 text-white rounded-l-full py-3 px-6 pl-12 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
          </div>
          <button 
            type="submit"
            className="bg-red-600 hover:bg-red-700 text-white px-6 rounded-r-full font-medium"
          >
            Search
          </button>
        </form>
      </div>

      {/* Results Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">
          {results.length} results for "{searchQuery}"
        </h1>
        <button 
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-full"
        >
          <Filter className="h-5 w-5 mr-2" />
          Filters
        </button>
      </div>

      {/* Filters (Collapsible) */}
      {showFilters && (
        <div className="mb-6 p-4 bg-gray-800 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-3">Filter by</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 mb-2">Upload Date</label>
              <select className="w-full bg-gray-700 text-white rounded px-3 py-2">
                <option>Any time</option>
                <option>Today</option>
                <option>This week</option>
                <option>This month</option>
                <option>This year</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-2">Duration</label>
              <select className="w-full bg-gray-700 text-white rounded px-3 py-2">
                <option>Any duration</option>
                <option>Short (under 4 minutes)</option>
                <option>Medium (4-20 minutes)</option>
                <option>Long (over 20 minutes)</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-2">Sort by</label>
              <select className="w-full bg-gray-700 text-white rounded px-3 py-2">
                <option>Most relevant</option>
                <option>Most recent</option>
                <option>Most popular</option>
                <option>Most viewed</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-2">Type</label>
              <select className="w-full bg-gray-700 text-white rounded px-3 py-2">
                <option>All types</option>
                <option>Videos</option>
                <option>Live streams</option>
                <option>Shorts</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Categories */}
      <div className="flex space-x-4 mb-6 overflow-x-auto pb-2">
        {categories.map((category, index) => (
          <button
            key={index}
            onClick={() => setSelectedCategory(category.name)}
            className={`flex items-center px-4 py-2 rounded-full whitespace-nowrap ${
              selectedCategory === category.name
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
            }`}
          >
            <category.icon className="h-4 w-4 mr-2" />
            {category.name}
          </button>
        ))}
      </div>

      {/* Search Results */}
      <div className="space-y-4">
        {results.map((video) => (
          <div key={video.id} className="flex bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors">
            <div className="relative w-64 flex-shrink-0">
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-1 py-0.5 rounded">
                {video.duration}
              </div>
            </div>
            <div className="p-4 flex-1">
              <h3 className="font-semibold text-white text-lg">{video.title}</h3>
              <div className="flex items-center mt-2">
                <img
                  src={video.channelAvatar}
                  alt={video.channel}
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <p className="font-semibold text-white">{video.channel}</p>
                  <p className="text-gray-400 text-sm">
                    {video.views} views • {video.timestamp}
                  </p>
                </div>
              </div>
              <p className="text-gray-300 mt-2 line-clamp-2">
                {video.title} - Learn how to build modern web applications with the latest technologies. 
                This tutorial covers everything from setup to deployment.
              </p>
            </div>
            <div className="p-4 flex items-center">
              <button className="p-2 rounded-full hover:bg-gray-600">
                <MoreHorizontal className="h-5 w-5 text-gray-400" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button */}
      <div className="mt-8 flex justify-center">
        <button className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Load More Results
        </button>
      </div>
    </div>
  );
};

export default StreamSphereSearchResultsPage;