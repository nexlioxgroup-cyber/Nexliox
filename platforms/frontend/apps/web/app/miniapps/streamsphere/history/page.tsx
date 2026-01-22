'use client';

import { useState } from 'react';
import { Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, Clock, X } from 'lucide-react';

// Mock data for history items
const mockHistoryItems = [
  {
    id: '1',
    title: 'Advanced React Patterns',
    channel: 'React Masters',
    channelAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=RM',
    views: '245K',
    timestamp: '2 hours ago',
    duration: '18:42',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=React+Patterns',
    progress: 75, // percentage watched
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
    progress: 100, // percentage watched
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
    progress: 30, // percentage watched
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
    progress: 100, // percentage watched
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
    progress: 60, // percentage watched
  },
];

const StreamSphereHistoryPage = () => {
  const [items, setItems] = useState(mockHistoryItems);
  const [showAll, setShowAll] = useState(false);

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all watch history?')) {
      setItems([]);
    }
  };

  const removeFromHistory = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  // Group items by date for better organization
  const groupedItems = items.reduce((acc: Record<string, typeof mockHistoryItems>, item) => {
    const date = item.timestamp.includes('hours') || item.timestamp.includes('day') || item.timestamp.includes('week') || item.timestamp.includes('month') || item.timestamp.includes('year') ? item.timestamp : 'Today';
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(item);
    return acc;
  }, {});

  const historySections = Object.entries(groupedItems);

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        <header className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white">History</h1>
            <p className="text-gray-400">Videos you've watched recently</p>
          </div>
          <button 
            onClick={clearHistory}
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-full text-sm font-medium"
          >
            Clear all
          </button>
        </header>

        {items.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No watch history yet</p>
            <p className="text-gray-500 text-sm mt-2">Videos you watch will appear here</p>
          </div>
        ) : (
          <div className="space-y-8">
            {historySections.map(([date, dateItems]) => (
              <div key={date}>
                <h2 className="text-lg font-bold text-white mb-4">{date}</h2>
                <div className="space-y-4">
                  {dateItems.map((item) => (
                    <div key={item.id} className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors relative">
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
                          
                          {/* Progress bar */}
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
                            <div 
                              className="h-full bg-red-600" 
                              style={{ width: `${item.progress}%` }}
                            ></div>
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
                            onClick={() => removeFromHistory(item.id)}
                            className="text-gray-400 hover:text-white p-1"
                          >
                            <X className="h-5 w-5" />
                          </button>
                          <button className="text-gray-400 hover:text-white p-1 mt-4">
                            <MoreHorizontal className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recommendations */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-white mb-4">Keep watching</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {items.filter(item => item.progress < 100).map((item) => (
              <div key={item.id} className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors">
                <div className="relative">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="w-full aspect-video object-cover"
                  />
                  <div className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white text-xs px-1 py-0.5 rounded">
                    {item.duration}
                  </div>
                  
                  {/* Progress bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
                    <div 
                      className="h-full bg-red-600" 
                      style={{ width: `${item.progress}%` }}
                    ></div>
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-white truncate">{item.title}</h3>
                  <p className="text-gray-400 text-sm mt-1 truncate">{item.channel}</p>
                  <p className="text-gray-400 text-sm">
                    {item.views} views • {item.timestamp}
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

export default StreamSphereHistoryPage;