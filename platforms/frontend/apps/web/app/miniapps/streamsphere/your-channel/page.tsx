'use client';

import { useState, useEffect } from 'react';
import { Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, Users, Eye, Calendar, Settings } from 'lucide-react';

// Mock data for channel
const mockChannelData = {
  name: 'Nexliox Tech',
  description: 'Welcome to our channel where we explore the latest in technology, web development, and innovation. Subscribe for weekly updates!',
  subscribers: '1.2M',
  totalViews: '45M',
  joinDate: 'Joined June 2020',
  avatar: 'https://via.placeholder.com/100x100/3b82f6/ffffff?text=NT',
  banner: 'https://via.placeholder.com/1200x300/1e40af/ffffff?text=Channel+Banner',
};

// Mock data for videos
const mockVideos = [
  {
    id: '1',
    title: 'Introduction to Next.js 14',
    views: '1.2M',
    timestamp: '2 days ago',
    duration: '12:34',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=Next.js+Tutorial',
  },
  {
    id: '2',
    title: 'Building a Full Stack Application with React and Node.js',
    views: '850K',
    timestamp: '1 week ago',
    duration: '25:42',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=React+Node',
  },
  {
    id: '3',
    title: 'Advanced TypeScript Patterns',
    views: '432K',
    timestamp: '3 days ago',
    duration: '18:15',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=TS+Patterns',
  },
  {
    id: '4',
    title: 'CSS Grid vs Flexbox: When to Use Which',
    views: '675K',
    timestamp: '5 days ago',
    duration: '10:22',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=CSS+Layout',
  },
];

const StreamSphereYourChannelPage = () => {
  const [channelData] = useState(mockChannelData);
  const [videos] = useState(mockVideos);
  const [activeTab, setActiveTab] = useState('videos');

  return (
    <div className="max-w-7xl mx-auto">
      {/* Channel Banner */}
      <div className="relative h-48 bg-gradient-to-r from-blue-900 to-purple-900">
        <img 
          src={channelData.banner} 
          alt="Channel Banner" 
          className="w-full h-full object-cover"
        />
      </div>

      {/* Channel Info */}
      <div className="px-4 pb-4 -mt-16 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end">
          <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-6">
            <img 
              src={channelData.avatar} 
              alt={channelData.name} 
              className="w-32 h-32 rounded-full border-4 border-gray-900 bg-gray-800"
            />
          </div>
          
          <div className="flex-1 text-white">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-bold">{channelData.name}</h1>
                <div className="flex items-center mt-1 text-gray-300">
                  <span>{channelData.subscribers} subscribers</span>
                  <span className="mx-2">•</span>
                  <span>{channelData.totalViews} views</span>
                </div>
              </div>
              
              <div className="flex space-x-2 mt-4 md:mt-0">
                <button className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-medium transition-colors">
                  Subscribe
                </button>
                <button className="bg-gray-700 hover:bg-gray-600 text-white p-2 rounded-full transition-colors">
                  <Settings className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            <div className="mt-4 text-gray-300">
              <p>{channelData.description}</p>
              <div className="flex items-center mt-2 text-sm">
                <Calendar className="h-4 w-4 mr-2" />
                <span>{channelData.joinDate}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Channel Tabs */}
      <div className="border-b border-gray-700 mt-6">
        <div className="flex space-x-8 px-4">
          {['videos', 'playlists', 'community', 'channels', 'about'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 px-1 font-medium capitalize ${
                activeTab === tab
                  ? 'text-white border-b-2 border-white'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-4">
        {activeTab === 'videos' && (
          <div>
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
                    <h3 className="font-semibold text-white truncate">{video.title}</h3>
                    <p className="text-gray-400 text-sm mt-1">{video.views} views • {video.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {activeTab === 'about' && (
          <div className="max-w-3xl">
            <h2 className="text-xl font-bold text-white mb-4">About</h2>
            <p className="text-gray-300 mb-6">{channelData.description}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-800 p-4 rounded-lg">
                <div className="flex items-center text-gray-300">
                  <Users className="h-5 w-5 mr-2" />
                  <span>{channelData.subscribers} subscribers</span>
                </div>
              </div>
              <div className="bg-gray-800 p-4 rounded-lg">
                <div className="flex items-center text-gray-300">
                  <Eye className="h-5 w-5 mr-2" />
                  <span>{channelData.totalViews} views</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StreamSphereYourChannelPage;