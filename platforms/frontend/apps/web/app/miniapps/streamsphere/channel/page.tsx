'use client';

import { useState, useEffect } from 'react';

// Define TypeScript interfaces
interface Video {
  id: string;
  title: string;
  views: string;
  timestamp: string;
  duration: string;
  thumbnail: string;
}

interface Channel {
  id: string;
  name: string;
  avatar: string;
  banner: string;
  subscribers: string;
  description: string;
  joinedDate: string;
  location: string;
  links: string[];
}

const StreamSphereChannelPage = () => {
  const [channel, setChannel] = useState<Channel | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [activeTab, setActiveTab] = useState('videos');
  const [loading, setLoading] = useState(true);

  // Mock API call to fetch data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock channel data
      const mockChannel: Channel = {
        id: 'ch1',
        name: 'Tech Tutorials',
        avatar: 'https://via.placeholder.com/100x100/6366f1/ffffff?text=TT',
        banner: 'https://via.placeholder.com/1200x300/6366f1/ffffff?text=Banner',
        subscribers: '1.2M',
        description: 'Creating high-quality tech tutorials for developers. Learn React, Next.js, TypeScript, and more!',
        joinedDate: 'May 15, 2020',
        location: 'San Francisco, CA',
        links: ['https://techtutorials.dev', 'https://twitter.com/techtuts', 'https://github.com/techtutorials']
      };
      
      // Mock videos data
      const mockVideos: Video[] = [
        {
          id: 'v1',
          title: 'Advanced React Patterns',
          views: '45K views',
          timestamp: '2 days ago',
          duration: '18:42',
          thumbnail: 'https://via.placeholder.com/320x180/6366f1/ffffff?text=Video+1'
        },
        {
          id: 'v2',
          title: 'Building a Full Stack App with Next.js',
          views: '128K views',
          timestamp: '1 week ago',
          duration: '25:18',
          thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=Video+2'
        },
        {
          id: 'v3',
          title: 'TypeScript Deep Dive: Generics Explained',
          views: '89K views',
          timestamp: '2 weeks ago',
          duration: '32:10',
          thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=Video+3'
        },
        {
          id: 'v4',
          title: 'CSS Tips You Wish You Knew Earlier',
          views: '201K views',
          timestamp: '3 weeks ago',
          duration: '12:35',
          thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=Video+4'
        },
        {
          id: 'v5',
          title: 'State Management in React: From Context to Redux',
          views: '156K views',
          timestamp: '1 month ago',
          duration: '28:56',
          thumbnail: 'https://via.placeholder.com/320x180/f59e0b/ffffff?text=Video+5'
        },
        {
          id: 'v6',
          title: 'Building Beautiful UIs with Tailwind CSS',
          views: '92K views',
          timestamp: '1 month ago',
          duration: '15:22',
          thumbnail: 'https://via.placeholder.com/320x180/06b6d4/ffffff?text=Video+6'
        }
      ];
      
      setChannel(mockChannel);
      setVideos(mockVideos);
      setLoading(false);
    };
    
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading channel...</p>
        </div>
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Channel not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <a href="/miniapps/streamsphere" className="text-xl font-bold text-red-600">
                StreamSphere
              </a>
              <nav className="hidden md:flex space-x-1">
                <a href="/miniapps/streamsphere/home" className="px-3 py-2 rounded-full hover:bg-gray-100">
                  Home
                </a>
                <a href="/miniapps/streamsphere/shorts" className="px-3 py-2 rounded-full hover:bg-gray-100">
                  Shorts
                </a>
                <a href="/miniapps/streamsphere/subscriptions" className="px-3 py-2 rounded-full hover:bg-gray-100">
                  Subscriptions
                </a>
                <a href="/miniapps/streamsphere/library" className="px-3 py-2 rounded-full hover:bg-gray-100">
                  Library
                </a>
              </nav>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search"
                  className="border border-gray-300 rounded-full px-4 py-1.5 pl-10 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </div>
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                U
              </div>
            </div>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto">
        {/* Channel Banner */}
        <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600 relative">
          <img 
            src={channel.banner} 
            alt={channel.name} 
            className="w-full h-full object-cover"
          />
        </div>
        
        {/* Channel Info */}
        <div className="px-4 pb-4">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-16 relative z-10">
            <div className="flex items-end">
              <img 
                src={channel.avatar} 
                alt={channel.name} 
                className="w-32 h-32 rounded-full border-4 border-white"
              />
              <div className="ml-4 mb-4">
                <h1 className="text-2xl font-bold">{channel.name}</h1>
                <p className="text-gray-600">{channel.subscribers} subscribers</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="bg-red-600 text-white px-6 py-2 rounded-full hover:bg-red-700">
                Subscribe
              </button>
              <button className="bg-gray-200 text-gray-800 px-6 py-2 rounded-full hover:bg-gray-300">
                Share
              </button>
            </div>
          </div>
          
          {/* Channel Description */}
          <div className="mt-6 bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-3">About</h2>
            <p className="text-gray-700 mb-4">{channel.description}</p>
            <div className="text-gray-600">
              <p className="mb-1"><span className="font-medium">Location:</span> {channel.location}</p>
              <p className="mb-1"><span className="font-medium">Joined:</span> {channel.joinedDate}</p>
              <div className="mt-2">
                <span className="font-medium">Links:</span>
                <div className="flex flex-wrap mt-1 space-x-2">
                  {channel.links.map((link, index) => (
                    <a 
                      key={index} 
                      href={link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Tab Navigation */}
          <div className="border-b border-gray-200 mt-6">
            <nav className="flex space-x-8">
              <button
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'videos'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab('videos')}
              >
                Videos
              </button>
              <button
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'playlists'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab('playlists')}
              >
                Playlists
              </button>
              <button
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'community'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab('community')}
              >
                Community
              </button>
              <button
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'channels'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab('channels')}
              >
                Channels
              </button>
            </nav>
          </div>
          
          {/* Tab Content */}
          <div className="mt-6">
            {activeTab === 'videos' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {videos.map(video => (
                  <div key={video.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                    <div className="relative">
                      <img 
                        src={video.thumbnail} 
                        alt={video.title} 
                        className="w-full h-40 object-cover"
                      />
                      <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-1 py-0.5 rounded">
                        {video.duration}
                      </div>
                    </div>
                    <div className="p-3">
                      <h3 className="font-medium line-clamp-2">{video.title}</h3>
                      <p className="text-gray-500 text-sm mt-1">{video.views} • {video.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {activeTab === 'playlists' && (
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-gray-500">No playlists available</p>
              </div>
            )}
            
            {activeTab === 'community' && (
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-gray-500">No community posts available</p>
              </div>
            )}
            
            {activeTab === 'channels' && (
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-gray-500">No related channels available</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StreamSphereChannelPage;