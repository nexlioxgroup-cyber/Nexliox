'use client';

import React, { useState } from 'react';
import { Play, ThumbsUp, MessageCircle, Share, MoreHorizontal } from 'lucide-react';

// Mock data for videos
const mockVideos = [
  {
    id: '1',
    title: 'Introduction to Next.js 14',
    channel: 'Tech Tutorials',
    views: '1.2M',
    timestamp: '2 days ago',
    duration: '12:34',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=Next.js+Tutorial',
    channelAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=TT',
  },
  {
    id: '2',
    title: 'Building a Full Stack Application with React and Node.js',
    channel: 'Code Master',
    views: '850K',
    timestamp: '1 week ago',
    duration: '25:42',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=React+Node',
    channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=CM',
  },
  {
    id: '3',
    title: 'Advanced TypeScript Patterns',
    channel: 'TypeScript Wizard',
    views: '432K',
    timestamp: '3 days ago',
    duration: '18:15',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=TS+Patterns',
    channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=TW',
  },
  {
    id: '4',
    title: 'CSS Grid vs Flexbox: When to Use Which',
    channel: 'CSS Pro',
    views: '675K',
    timestamp: '5 days ago',
    duration: '10:22',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=CSS+Layout',
    channelAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=CP',
  },
  {
    id: '5',
    title: 'State Management in React: Complete Guide',
    channel: 'React Guru',
    views: '920K',
    timestamp: '1 day ago',
    duration: '30:18',
    thumbnail: 'https://via.placeholder.com/320x180/f97316/ffffff?text=React+State',
    channelAvatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=RG',
  },
  {
    id: '6',
    title: 'Building a Real-time Chat App with WebSockets',
    channel: 'Web Dev Simplified',
    views: '543K',
    timestamp: '4 days ago',
    duration: '22:45',
    thumbnail: 'https://via.placeholder.com/320x180/06b6d4/ffffff?text=WebSockets',
    channelAvatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=WD',
  },
];

const StreamSphereHomePage = () => {
  const [videos] = useState(mockVideos);
  const [sortBy, setSortBy] = useState('Recommended');

  return (
    <div className="p-4 max-w-7xl mx-auto">
      {/* Sort Options */}
      <div className="flex space-x-4 mb-6 overflow-x-auto pb-2">
        {['Recommended', 'Popular', 'New', 'Watched', 'Subscriptions'].map((option) => (
          <button
            key={option}
            onClick={() => setSortBy(option)}
            className={`px-4 py-2 rounded-full whitespace-nowrap ${
              sortBy === option
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
            }`}
          >
            {option}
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

export default StreamSphereHomePage;