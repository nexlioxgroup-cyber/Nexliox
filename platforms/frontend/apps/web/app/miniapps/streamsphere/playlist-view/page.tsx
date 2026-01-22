'use client';

import { useState, useEffect } from 'react';

// Define TypeScript interfaces
interface Video {
  id: string;
  title: string;
  channel: string;
  views: string;
  timestamp: string;
  duration: string;
  thumbnail: string;
  channelAvatar: string;
  playlistIndex: number;
}

interface Playlist {
  id: string;
  title: string;
  description: string;
  videoCount: number;
  thumbnail: string;
  channel: string;
  channelAvatar: string;
  createdDate: string;
  views: string;
}

const StreamSpherePlaylistViewPage = () => {
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock API call to fetch data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock playlist data
      const mockPlaylist: Playlist = {
        id: 'pl1',
        title: 'Learning React - Complete Course',
        description: 'A comprehensive playlist to learn React from basics to advanced concepts. Includes hooks, context, state management, and more.',
        videoCount: 12,
        thumbnail: 'https://via.placeholder.com/400x225/6366f1/ffffff?text=Playlist+Cover',
        channel: 'React Masters',
        channelAvatar: 'https://via.placeholder.com/40x40/6366f1/ffffff?text=RM',
        createdDate: 'May 15, 2023',
        views: '1.2M views'
      };
      
      // Mock videos data
      const mockVideos: Video[] = [
        {
          id: 'v1',
          title: 'Introduction to React',
          channel: 'React Masters',
          views: '245K views',
          timestamp: 'May 15, 2023',
          duration: '15:32',
          thumbnail: 'https://via.placeholder.com/320x180/6366f1/ffffff?text=Video+1',
          channelAvatar: 'https://via.placeholder.com/40x40/6366f1/ffffff?text=RM',
          playlistIndex: 1
        },
        {
          id: 'v2',
          title: 'React Components and Props',
          channel: 'React Masters',
          views: '189K views',
          timestamp: 'May 16, 2023',
          duration: '18:45',
          thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=Video+2',
          channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=RM',
          playlistIndex: 2
        },
        {
          id: 'v3',
          title: 'State and Lifecycle in React',
          channel: 'React Masters',
          views: '156K views',
          timestamp: 'May 17, 2023',
          duration: '22:18',
          thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=Video+3',
          channelAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=RM',
          playlistIndex: 3
        },
        {
          id: 'v4',
          title: 'Handling Events in React',
          channel: 'React Masters',
          views: '132K views',
          timestamp: 'May 18, 2023',
          duration: '14:32',
          thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=Video+4',
          channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=RM',
          playlistIndex: 4
        },
        {
          id: 'v5',
          title: 'Conditional Rendering',
          channel: 'React Masters',
          views: '128K views',
          timestamp: 'May 19, 2023',
          duration: '16:45',
          thumbnail: 'https://via.placeholder.com/320x180/f59e0b/ffffff?text=Video+5',
          channelAvatar: 'https://via.placeholder.com/40x40/f59e0b/ffffff?text=RM',
          playlistIndex: 5
        },
        {
          id: 'v6',
          title: 'Lists and Keys in React',
          channel: 'React Masters',
          views: '112K views',
          timestamp: 'May 20, 2023',
          duration: '19:22',
          thumbnail: 'https://via.placeholder.com/320x180/06b6d4/ffffff?text=Video+6',
          channelAvatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=RM',
          playlistIndex: 6
        },
        {
          id: 'v7',
          title: 'Forms in React',
          channel: 'React Masters',
          views: '98K views',
          timestamp: 'May 21, 2023',
          duration: '21:10',
          thumbnail: 'https://via.placeholder.com/320x180/ec4899/ffffff?text=Video+7',
          channelAvatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=RM',
          playlistIndex: 7
        },
        {
          id: 'v8',
          title: 'Lifting State Up',
          channel: 'React Masters',
          views: '89K views',
          timestamp: 'May 22, 2023',
          duration: '17:35',
          thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=Video+8',
          channelAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=RM',
          playlistIndex: 8
        },
        {
          id: 'v9',
          title: 'Composition vs Inheritance',
          channel: 'React Masters',
          views: '76K views',
          timestamp: 'May 23, 2023',
          duration: '12:48',
          thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=Video+9',
          channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=RM',
          playlistIndex: 9
        },
        {
          id: 'v10',
          title: 'Thinking in React',
          channel: 'React Masters',
          views: '68K views',
          timestamp: 'May 24, 2023',
          duration: '24:15',
          thumbnail: 'https://via.placeholder.com/320x180/6366f1/ffffff?text=Video+10',
          channelAvatar: 'https://via.placeholder.com/40x40/6366f1/ffffff?text=RM',
          playlistIndex: 10
        }
      ];
      
      setPlaylist(mockPlaylist);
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
          <p className="mt-4 text-gray-600">Loading playlist...</p>
        </div>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Playlist not found</p>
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
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Playlist Header */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row">
            <div className="md:w-1/3 mb-4 md:mb-0">
              <img 
                src={playlist.thumbnail} 
                alt={playlist.title} 
                className="w-full h-auto rounded-lg"
              />
            </div>
            <div className="md:w-2/3 md:pl-6">
              <h1 className="text-2xl font-bold">{playlist.title}</h1>
              <div className="flex items-center mt-2">
                <img 
                  src={playlist.channelAvatar} 
                  alt={playlist.channel} 
                  className="w-8 h-8 rounded-full"
                />
                <span className="ml-2 font-medium">{playlist.channel}</span>
              </div>
              <p className="text-gray-600 mt-2">{playlist.views} • {playlist.videoCount} videos</p>
              <p className="text-gray-700 mt-3">{playlist.description}</p>
              <div className="flex mt-4 space-x-3">
                <button className="bg-red-600 text-white px-6 py-2 rounded-full hover:bg-red-700">
                  Play All
                </button>
                <button className="bg-gray-200 text-gray-800 px-6 py-2 rounded-full hover:bg-gray-300">
                  Shuffle
                </button>
                <button className="bg-gray-200 text-gray-800 px-6 py-2 rounded-full hover:bg-gray-300">
                  Save
                </button>
                <button className="bg-gray-200 text-gray-800 px-6 py-2 rounded-full hover:bg-gray-300">
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Playlist Videos */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Videos ({playlist.videoCount})</h2>
          <div className="space-y-4">
            {videos.map(video => (
              <div key={video.id} className="bg-white rounded-lg shadow p-4 flex">
                <div className="relative w-40 flex-shrink-0">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title} 
                    className="w-full h-24 object-cover rounded"
                  />
                  <div className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white text-xs px-1 py-0.5 rounded">
                    {video.duration}
                  </div>
                  <div className="absolute top-1 left-1 bg-black bg-opacity-70 text-white text-xs px-1.5 py-0.5 rounded-full">
                    {video.playlistIndex}
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="font-medium line-clamp-2">{video.title}</h3>
                  <div className="flex items-center mt-2">
                    <img 
                      src={video.channelAvatar} 
                      alt={video.channel} 
                      className="w-8 h-8 rounded-full mr-2"
                    />
                    <div>
                      <p className="text-gray-600 text-sm">{video.channel}</p>
                      <p className="text-gray-500 text-sm">{video.views} • {video.timestamp}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center ml-4">
                  <button className="text-gray-400 hover:text-red-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StreamSpherePlaylistViewPage;