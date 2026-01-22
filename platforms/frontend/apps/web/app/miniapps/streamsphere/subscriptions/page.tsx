'use client';

import { useState } from 'react';
import { Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, Bell, BellOff } from 'lucide-react';

// Mock data for videos from subscribed channels
const mockSubscribedVideos = [
  {
    id: '1',
    title: 'New React Features in 2024',
    channel: 'React Masters',
    channelAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=RM',
    views: '245K',
    timestamp: '2 hours ago',
    duration: '18:42',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=React+2024',
    isLive: false,
  },
  {
    id: '2',
    title: 'Advanced TypeScript Patterns',
    channel: 'TypeScript Wizard',
    channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=TW',
    views: '189K',
    timestamp: '5 hours ago',
    duration: '22:15',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=TS+Patterns',
    isLive: false,
  },
  {
    id: '3',
    title: 'LIVE: Building a Full Stack App',
    channel: 'Code Master',
    channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=CM',
    views: '3.2K',
    timestamp: 'LIVE',
    duration: '',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=LIVE+Stream',
    isLive: true,
  },
  {
    id: '4',
    title: 'CSS Grid vs Flexbox Deep Dive',
    channel: 'CSS Pro',
    channelAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=CP',
    views: '156K',
    timestamp: '1 day ago',
    duration: '15:30',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=CSS+Grid',
    isLive: false,
  },
  {
    id: '5',
    title: 'State Management in 2024',
    channel: 'State Guru',
    channelAvatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=SG',
    views: '312K',
    timestamp: '1 day ago',
    duration: '25:18',
    thumbnail: 'https://via.placeholder.com/320x180/f97316/ffffff?text=State+Mgmt',
    isLive: false,
  },
  {
    id: '6',
    title: 'LIVE: Q&A Session - Next.js',
    channel: 'Next.js Ninja',
    channelAvatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=NN',
    views: '1.8K',
    timestamp: 'LIVE',
    duration: '',
    thumbnail: 'https://via.placeholder.com/320x180/06b6d4/ffffff?text=LIVE+Q&A',
    isLive: true,
  },
];

const StreamSphereSubscriptionsPage = () => {
  const [videos] = useState(mockSubscribedVideos);
  const [sortBy, setSortBy] = useState('Recent');
  const [showNotifications, setShowNotifications] = useState(true);

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-white">Subscriptions</h1>
          <p className="text-gray-400">Videos from channels you subscribe to</p>
        </header>

        {/* Sort Options */}
        <div className="flex space-x-4 mb-6 overflow-x-auto pb-2">
          {['Recent', 'Popular', 'Watched'].map((option) => (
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
                {video.isLive ? (
                  <div className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded">
                    LIVE
                  </div>
                ) : (
                  <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-1 py-0.5 rounded">
                    {video.duration}
                  </div>
                )}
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
                  <button 
                    className="p-1 rounded-full hover:bg-gray-600"
                    onClick={() => setShowNotifications(!showNotifications)}
                  >
                    {showNotifications ? (
                      <Bell className="h-5 w-5 text-gray-400" />
                    ) : (
                      <BellOff className="h-5 w-5 text-gray-400" />
                    )}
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
    </div>
  );
};

export default StreamSphereSubscriptionsPage;