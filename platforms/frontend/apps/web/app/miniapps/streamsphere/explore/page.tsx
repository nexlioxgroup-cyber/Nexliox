'use client';

import React, { useState } from 'react';
import { Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, TrendingUp, Clock, Users, Music, Gamepad2, Lightbulb, Film, Heart } from 'lucide-react';

// Mock data for videos
const mockVideos = [
  {
    id: '1',
    title: 'Top 10 JavaScript Tips Every Developer Should Know',
    channel: 'Code Master',
    views: '2.1M',
    timestamp: '3 days ago',
    duration: '15:42',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=JS+Tips',
    channelAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=CM',
    category: 'Programming',
  },
  {
    id: '2',
    title: 'Building a Full Stack Application with Next.js 14',
    channel: 'Next.js Pro',
    views: '1.8M',
    timestamp: '1 week ago',
    duration: '28:15',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=Next.js+14',
    channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=NJ',
    category: 'Programming',
  },
  {
    id: '3',
    title: 'Advanced React Patterns and Techniques',
    channel: 'React Wizard',
    views: '950K',
    timestamp: '5 days ago',
    duration: '22:30',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=React+Patterns',
    channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=RW',
    category: 'Programming',
  },
  {
    id: '4',
    title: 'Complete Guide to TypeScript in 2024',
    channel: 'TypeScript Guru',
    views: '1.5M',
    timestamp: '2 days ago',
    duration: '35:20',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=TS+Guide',
    channelAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=TG',
    category: 'Programming',
  },
  {
    id: '5',
    title: 'CSS Grid vs Flexbox: Complete Comparison',
    channel: 'CSS Expert',
    views: '720K',
    timestamp: '4 days ago',
    duration: '18:45',
    thumbnail: 'https://via.placeholder.com/320x180/f97316/ffffff?text=CSS+Comparison',
    channelAvatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=CE',
    category: 'Programming',
  },
  {
    id: '6',
    title: 'State Management in React: Complete Guide',
    channel: 'React Master',
    views: '1.3M',
    timestamp: '6 days ago',
    duration: '25:10',
    thumbnail: 'https://via.placeholder.com/320x180/06b6d4/ffffff?text=React+State',
    channelAvatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=RM',
    category: 'Programming',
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

const StreamSphereExplorePage = () => {
  const [videos] = useState(mockVideos);
  const [selectedCategory, setSelectedCategory] = useState('All');

  return (
    <div className="p-4 max-w-7xl mx-auto">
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

export default StreamSphereExplorePage;