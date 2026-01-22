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
}

interface TrendingVideo {
  id: string;
  title: string;
  channel: string;
  views: string;
  thumbnail: string;
}

const StreamSphereHomePage = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [trendingVideos, setTrendingVideos] = useState<TrendingVideo[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock API call to fetch data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock videos data
      const mockVideos: Video[] = [
        {
          id: '1',
          title: 'Introduction to Next.js 14 with App Router',
          channel: 'Tech Tutorials',
          views: '128K views',
          timestamp: '2 days ago',
          duration: '12:34',
          thumbnail: 'https://via.placeholder.com/320x180/6366f1/ffffff?text=Video+1',
          channelAvatar: 'https://via.placeholder.com/40x40/6366f1/ffffff?text=TT'
        },
        {
          id: '2',
          title: 'Building a Full Stack Application with React and Node.js',
          channel: 'Code Master',
          views: '89K views',
          timestamp: '1 week ago',
          duration: '25:42',
          thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=Video+2',
          channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=CM'
        },
        {
          id: '3',
          title: 'Advanced TypeScript Patterns for Large Applications',
          channel: 'TypeScript Wizard',
          views: '64K views',
          timestamp: '3 days ago',
          duration: '18:15',
          thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=Video+3',
          channelAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=TW'
        },
        {
          id: '4',
          title: 'State Management in React: From Context to Redux',
          channel: 'React Expert',
          views: '201K views',
          timestamp: '5 days ago',
          duration: '32:10',
          thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=Video+4',
          channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=RE'
        },
        {
          id: '5',
          title: 'Building Beautiful UIs with Tailwind CSS',
          channel: 'Design Guru',
          views: '156K views',
          timestamp: '1 day ago',
          duration: '15:22',
          thumbnail: 'https://via.placeholder.com/320x180/f59e0b/ffffff?text=Video+5',
          channelAvatar: 'https://via.placeholder.com/40x40/f59e0b/ffffff?text=DG'
        },
        {
          id: '6',
          title: 'Understanding Microservices Architecture',
          channel: 'System Design Pro',
          views: '92K views',
          timestamp: '4 days ago',
          duration: '28:56',
          thumbnail: 'https://via.placeholder.com/320x180/06b6d4/ffffff?text=Video+6',
          channelAvatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=SD'
        }
      ];
      
      // Mock trending videos
      const mockTrending: TrendingVideo[] = [
        {
          id: 't1',
          title: 'Top 10 JavaScript Tips Every Developer Should Know',
          channel: 'JS Tips',
          views: '450K views',
          thumbnail: 'https://via.placeholder.com/320x180/ec4899/ffffff?text=Trending+1'
        },
        {
          id: 't2',
          title: 'Learn React in 1 Hour - Beginner Tutorial',
          channel: 'React Basics',
          views: '1.2M views',
          thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=Trending+2'
        },
        {
          id: 't3',
          title: 'Building a Real-time Chat App with WebSockets',
          channel: 'Web Dev Simplified',
          views: '320K views',
          thumbnail: 'https://via.placeholder.com/320x180/14b8a6/ffffff?text=Trending+3'
        }
      ];
      
      setVideos(mockVideos);
      setTrendingVideos(mockTrending);
      setLoading(false);
    };
    
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading StreamSphere...</p>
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
                <a href="/miniapps/streamsphere/home" className="px-3 py-2 rounded-full hover:bg-gray-100 bg-gray-100 font-medium">
                  Home
                </a>
                <a href="/miniapps/streamsphere/trending" className="px-3 py-2 rounded-full hover:bg-gray-100">
                  Trending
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
        {/* Trending Section */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Trending Now</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trendingVideos.map(video => (
              <div key={video.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title} 
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-1.5 py-0.5 rounded">
                    LIVE
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-medium line-clamp-2">{video.title}</h3>
                  <p className="text-gray-600 text-sm mt-1">{video.channel}</p>
                  <p className="text-gray-500 text-sm">{video.views}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        
        {/* Recommended Videos */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Recommended For You</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
                  <div className="flex">
                    <img 
                      src={video.channelAvatar} 
                      alt={video.channel} 
                      className="w-10 h-10 rounded-full mr-3"
                    />
                    <div>
                      <h3 className="font-medium line-clamp-2">{video.title}</h3>
                      <p className="text-gray-600 text-sm">{video.channel}</p>
                      <p className="text-gray-500 text-sm">{video.views} • {video.timestamp}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default StreamSphereHomePage;