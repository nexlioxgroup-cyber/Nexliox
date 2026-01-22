'use client';

import { useState } from 'react';
import { Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, Clock, Heart, Bookmark, Download, Music, Film, Gamepad2, Tv } from 'lucide-react';

// Mock data for library items
const mockLibraryItems = [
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
    isWatched: true,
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
];

const StreamSphereLibraryPage = () => {
  const [activeTab, setActiveTab] = useState('playlists');
  const [items] = useState(mockLibraryItems);

  const libraryTabs = [
    { id: 'playlists', name: 'Playlists', icon: <Bookmark className="h-5 w-5" /> },
    { id: 'history', name: 'History', icon: <Clock className="h-5 w-5" /> },
    { id: 'liked', name: 'Liked videos', icon: <Heart className="h5 w-5" /> },
    { id: 'watchlater', name: 'Watch later', icon: <Clock className="h-5 w-5" /> },
    { id: 'downloads', name: 'Downloads', icon: <Download className="h-5 w-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-white">Library</h1>
          <p className="text-gray-400">Your saved content and playlists</p>
        </header>

        {/* Library Tabs */}
        <div className="flex space-x-1 mb-6 overflow-x-auto pb-2">
          {libraryTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center px-4 py-2 rounded-full whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-gray-300'
              }`}
            >
              {tab.icon}
              <span className="ml-2">{tab.name}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'playlists' && (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white mb-4">Your Playlists</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((id) => (
                    <div key={id} className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition-colors cursor-pointer">
                      <div className="flex items-center">
                        <div className="bg-gray-700 rounded w-16 h-16 flex items-center justify-center mr-4">
                          <Bookmark className="h-8 w-8 text-gray-400" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">Playlist {id}</h3>
                          <p className="text-gray-400 text-sm">5 videos</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h2 className="text-xl font-bold text-white mb-4">Created Playlists</h2>
                <div className="bg-gray-800 rounded-lg overflow-hidden">
                  {[1, 2, 3].map((id) => (
                    <div key={id} className="p-4 border-b border-gray-700 last:border-0 flex items-center justify-between hover:bg-gray-750 transition-colors">
                      <div className="flex items-center">
                        <div className="bg-gray-700 rounded w-12 h-12 flex items-center justify-center mr-4">
                          <Bookmark className="h-6 w-6 text-gray-400" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">My Tech Collection {id}</h3>
                          <p className="text-gray-400 text-sm">3 videos • Created 2 weeks ago</p>
                        </div>
                      </div>
                      <button className="text-gray-400 hover:text-white">
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4">Watch History</h2>
              <div className="space-y-4">
                {items.filter(item => item.isWatched).map((item) => (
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
                      <div className="p-3 flex items-center">
                        <button className="text-gray-400 hover:text-white p-1">
                          <MoreHorizontal className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {items.filter(item => item.isWatched).length === 0 && (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No history yet</p>
                    <p className="text-gray-500 text-sm">Videos you watch will appear here</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'liked' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4">Liked Videos</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {items.map((item) => (
                  <div key={item.id} className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors">
                    <div className="relative">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-full aspect-video object-cover"
                      />
                      <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-1 py-0.5 rounded">
                        {item.duration}
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="flex">
                        <div className="flex-shrink-0 mr-3">
                          <img
                            src={item.channelAvatar}
                            alt={item.channel}
                            className="w-8 h-8 rounded-full"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-white truncate text-sm">{item.title}</h3>
                          <p className="text-gray-400 text-xs truncate">{item.channel}</p>
                          <p className="text-gray-400 text-xs">
                            {item.views} views • {item.timestamp}
                          </p>
                        </div>
                        <button className="p-1 rounded-full hover:bg-gray-600">
                          <MoreHorizontal className="h-4 w-4 text-gray-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'watchlater' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4">Watch Later</h2>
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
                      <div className="p-3 flex items-center">
                        <button className="text-gray-400 hover:text-white p-1 mr-2">
                          <Heart className="h-5 w-5" />
                        </button>
                        <button className="text-gray-400 hover:text-white p-1">
                          <MoreHorizontal className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'downloads' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4">Downloads</h2>
              <div className="text-center py-12">
                <Download className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No downloaded videos yet</p>
                <p className="text-gray-500 text-sm mt-2">Videos you download will appear here</p>
                <button className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full">
                  Download Videos
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StreamSphereLibraryPage;