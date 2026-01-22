'use client';

import { useState } from 'react';
import { Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, Clock, X, Plus } from 'lucide-react';

// Mock data for watch later items
const mockWatchLaterItems = [
  {
    id: '1',
    title: 'Advanced React Patterns',
    channel: 'React Masters',
    channelAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=RM',
    views: '245K',
    timestamp: '2 hours ago',
    duration: '18:42',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=React+Patterns',
    isWatched: false,
  },
  {
    id: '2',
    title: 'TypeScript Best Practices',
    channel: 'TS Wizard',
    channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=TW',
    views: '189K',
    timestamp: '5 hours ago',
    duration: '22:15',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=TS+Best',
    isWatched: false,
  },
  {
    id: '3',
    title: 'CSS Animations Masterclass',
    channel: 'CSS Pro',
    channelAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=CP',
    views: '156K',
    timestamp: '1 day ago',
    duration: '15:30',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=CSS+Anim',
    isWatched: false,
  },
  {
    id: '4',
    title: 'State Management in 2024',
    channel: 'State Guru',
    channelAvatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=SG',
    views: '312K',
    timestamp: '2 days ago',
    duration: '25:18',
    thumbnail: 'https://via.placeholder.com/320x180/f97316/ffffff?text=State+Mgmt',
    isWatched: false,
  },
  {
    id: '5',
    title: 'Building a Full Stack App',
    channel: 'Code Master',
    channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=CM',
    views: '420K',
    timestamp: '3 days ago',
    duration: '42:10',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=Full+Stack',
    isWatched: false,
  },
];

const StreamSphereWatchLaterPage = () => {
  const [items, setItems] = useState(mockWatchLaterItems);
  const [showAll, setShowAll] = useState(false);

  const clearWatchLater = () => {
    if (window.confirm('Are you sure you want to clear all Watch Later items?')) {
      setItems([]);
    }
  };

  const removeFromWatchLater = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const markAsWatched = (id: string) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, isWatched: true } : item
    ));
  };

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        <header className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white">Watch Later</h1>
            <p className="text-gray-400">Videos you saved to watch later</p>
          </div>
          <button 
            onClick={clearWatchLater}
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-full text-sm font-medium"
          >
            Clear all
          </button>
        </header>

        {items.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No videos in Watch Later</p>
            <p className="text-gray-500 text-sm mt-2">Videos you add to Watch Later will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors">
                <div className="flex">
                  <div className="relative w-40 flex-shrink-0">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white text-xs px-1 py-0.5 rounded">
                      {item.duration}
                    </div>
                  </div>
                  <div className="p-3 flex-1">
                    <h3 className="font-semibold text-white">{item.title}</h3>
                    <p className="text-gray-400 text-sm mt-1">{item.channel}</p>
                    <p className="text-gray-400 text-sm">
                      {item.views} views • {item.timestamp}
                    </p>
                  </div>
                  <div className="p-3 flex flex-col items-center">
                    <button 
                      onClick={() => removeFromWatchLater(item.id)}
                      className="text-gray-400 hover:text-white p-1"
                    >
                      <X className="h-5 w-5" />
                    </button>
                    <button 
                      onClick={() => markAsWatched(item.id)}
                      className="text-gray-400 hover:text-white p-1 mt-2"
                    >
                      <Play className="h-5 w-5" />
                    </button>
                    <button className="text-gray-400 hover:text-white p-1 mt-2">
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recommendations */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-white mb-4">More videos you might like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((id) => (
              <div key={id} className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors">
                <div className="relative">
                  <div className="bg-gray-700 w-full aspect-video flex items-center justify-center">
                    <Play className="h-10 w-10 text-gray-400" />
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-white truncate">Recommended Video {id}</h3>
                  <p className="text-gray-400 text-sm mt-1 truncate">Channel {id}</p>
                  <p className="text-gray-400 text-sm">
                    100K views • 3 days ago
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamSphereWatchLaterPage;