'use client';

import React, { useState } from 'react';
import { Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, TrendingUp, Clock, Users, Music, Gamepad2, Lightbulb, Film, Heart } from 'lucide-react';

// Mock data for trending videos
const mockTrendingVideos = [
  {
    id: '1',
    title: 'Top Trending Video This Week',
    channel: 'Trending Channel',
    views: '12.5M',
    timestamp: '2 hours ago',
    duration: '10:22',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=Trending+1',
    channelAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=TC',
    category: 'Entertainment',
  },
  {
    id: '2',
    title: 'Viral Content of the Day',
    channel: 'Viral Master',
    views: '8.7M',
    timestamp: '4 hours ago',
    duration: '15:45',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=Trending+2',
    channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=VM',
    category: 'Comedy',
  },
  {
    id: '3',
    title: 'Breaking: Major News Story',
    channel: 'News Network',
    views: '6.2M',
    timestamp: '1 hour ago',
    duration: '22:18',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=Trending+3',
    channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=NN',
    category: 'News',
  },
  {
    id: '4',
    title: 'New Music Video Just Released',
    channel: 'Music Central',
    views: '15.3M',
    timestamp: '30 minutes ago',
    duration: '3:45',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=Trending+4',
    channelAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=MC',
    category: 'Music',
  },
  {
    id: '5',
    title: 'Gaming Stream That Broke Records',
    channel: 'Gaming Pro',
    views: '9.1M',
    timestamp: '5 hours ago',
    duration: '4:22:10',
    thumbnail: 'https://via.placeholder.com/320x180/f97316/ffffff?text=Trending+5',
    channelAvatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=GP',
    category: 'Gaming',
  },
  {
    id: '6',
    title: 'Educational Content Going Viral',
    channel: 'Learn Hub',
    views: '4.8M',
    timestamp: '6 hours ago',
    duration: '18:33',
    thumbnail: 'https://via.placeholder.com/320x180/06b6d4/ffffff?text=Trending+6',
    channelAvatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=LH',
    category: 'Education',
  },
];

const categories = [
  { name: 'All', icon: TrendingUp },
  { name: 'Music', icon: Music },
  { name: 'Gaming', icon: Gamepad2 },
  { name: 'News', icon: Lightbulb },
  { name: 'Movies', icon: Film },
  { name: 'Sports', icon: Users },
  { name: 'Learning', icon: Lightbulb },
  { name: 'Fashion', icon: Heart },
  { name: 'Podcasts', icon: Clock },
];

const StreamSphereTrendingPage = () => {
  const [videos] = useState(mockTrendingVideos);
  const [selectedCategory, setSelectedCategory] = useState('All');

  return (
    <div className="p-4 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Trending</h1>
        <p className="text-gray-400">Videos that are trending now</p>
      </div>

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

      {/* Video Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {videos.map((video) => (
          <div key={video.id} className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors">
            <div className="relative">
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full aspect-video object-cover"
              />
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-1 py-0.5 rounded">
                {video.duration}
              </div>
            </div>
            <div className="p-3">
              <div className="flex">
                <div className="flex-shrink-0 mr-3">
                  <img
                    src={video.channelAvatar}
                    alt={video.channel}
                    className="w-10 h-10 rounded-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">{video.title}</h3>
                  <p className="text-gray-400 text-sm truncate">{video.channel}</p>
                  <p className="text-gray-400 text-sm">
                    {video.views} views • {video.timestamp}
                  </p>
                </div>
                <button className="p-1 rounded-full hover:bg-gray-600">
                  <MoreHorizontal className="h-5 w-5 text-gray-400" />
                </button>
              </div>
              <div className="flex mt-2 space-x-4 text-gray-400">
                <button className="flex items-center space-x-1 hover:text-white">
                  <ThumbsUp className="h-4 w-4" />
                  <span className="text-xs">Like</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-white">
                  <MessageCircle className="h-4 w-4" />
                  <span className="text-xs">Comment</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-white">
                  <Share className="h-4 w-4" />
                  <span className="text-xs">Share</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button */}
      <div className="mt-8 flex justify-center">
        <button className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Load More Videos
        </button>
      </div>
    </div>
  );
};

export default StreamSphereTrendingPage;