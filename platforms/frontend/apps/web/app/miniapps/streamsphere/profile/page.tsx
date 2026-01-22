'use client';

import React, { useState } from 'react';
import { Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, UserPlus, Settings, Clock, History, Calendar, Users, Eye } from 'lucide-react';

// Mock data for user profile
const userProfile = {
  username: 'streamsphere_user',
  channelName: 'Tech Tutorials',
  description: 'Creating educational content about web development, React, and modern JavaScript. Subscribe for weekly tutorials!',
  subscribers: 245000,
  videos: 128,
  views: 12450000,
  joinedDate: 'March 2020',
  verified: true,
};

// Mock data for user videos
const mockVideos = [
  { 
    id: '1', 
    title: 'Introduction to React Hooks',
    thumbnail: 'https://via.placeholder.com/320x180/3b82f6/ffffff?text=React+Hooks',
    views: '124K',
    timestamp: '2 days ago',
    duration: '12:34',
    likes: 2450,
    userLiked: false
  },
  { 
    id: '2', 
    title: 'Building a Full Stack App with Next.js',
    thumbnail: 'https://via.placeholder.com/320x180/ef4444/ffffff?text=Next.js+App',
    views: '89K',
    timestamp: '1 week ago',
    duration: '25:42',
    likes: 1890,
    userLiked: true
  },
  { 
    id: '3', 
    title: 'Advanced TypeScript Patterns',
    thumbnail: 'https://via.placeholder.com/320x180/10b981/ffffff?text=TS+Patterns',
    views: '210K',
    timestamp: '2 weeks ago',
    duration: '18:15',
    likes: 3200,
    userLiked: false
  },
  { 
    id: '4', 
    title: 'CSS Grid vs Flexbox: Complete Guide',
    thumbnail: 'https://via.placeholder.com/320x180/8b5cf6/ffffff?text=CSS+Guide',
    views: '156K',
    timestamp: '3 weeks ago',
    duration: '10:22',
    likes: 1560,
    userLiked: false
  },
];

const StreamSphereProfilePage = () => {
  const [user] = useState(userProfile);
  const [videos, setVideos] = useState(mockVideos);
  const [activeTab, setActiveTab] = useState('videos');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleLike = (videoId: string) => {
    setVideos(videos.map(video => {
      if (video.id === videoId) {
        const newLikes = video.userLiked ? video.likes - 1 : video.likes + 1;
        return { ...video, likes: newLikes, userLiked: !video.userLiked };
      }
      return video;
    }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center p-6 border-b border-gray-700">
        <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-6">
          <img 
            src="https://via.placeholder.com/150x150/6366f1/ffffff?text=TT" 
            alt={user.channelName} 
            className="w-32 h-32 rounded-full"
          />
        </div>
        
        <div className="flex-1 w-full">
          <div className="flex flex-col md:flex-row md:items-center mb-4">
            <h1 className="text-2xl font-bold mr-6 mb-2 md:mb-0">{user.channelName} {user.verified && '✓'}</h1>
            <div className="flex space-x-3">
              <button 
                onClick={() => setIsSubscribed(!isSubscribed)}
                className={`px-6 py-2 rounded-full font-medium ${
                  isSubscribed 
                    ? 'bg-gray-600 text-white hover:bg-gray-700' 
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
              <button className="p-2 rounded-full hover:bg-gray-700">
                <Settings className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          {/* Stats */}
          <div className="flex space-x-8 mb-4 text-gray-400">
            <div>
              <span className="font-semibold text-white">{user.subscribers.toLocaleString()}</span> subscribers
            </div>
            <div>
              <span className="font-semibold text-white">{user.videos}</span> videos
            </div>
            <div>
              <span className="font-semibold text-white">{user.views.toLocaleString()}</span> views
            </div>
          </div>
          
          {/* Channel Info */}
          <div className="text-gray-300">
            <p className="mb-2">{user.description}</p>
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2" />
              <span>Joined {user.joinedDate}</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setActiveTab('videos')}
          className={`flex-1 flex items-center justify-center py-4 px-1 text-sm font-medium ${
            activeTab === 'videos'
              ? 'text-white border-b-2 border-white'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Videos
        </button>
        <button
          onClick={() => setActiveTab('playlists')}
          className={`flex-1 flex items-center justify-center py-4 px-1 text-sm font-medium ${
            activeTab === 'playlists'
              ? 'text-white border-b-2 border-white'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Playlists
        </button>
        <button
          onClick={() => setActiveTab('community')}
          className={`flex-1 flex items-center justify-center py-4 px-1 text-sm font-medium ${
            activeTab === 'community'
              ? 'text-white border-b-2 border-white'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Community
        </button>
      </div>
      
      {/* Videos Grid */}
      {activeTab === 'videos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
          {videos.map(video => (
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
                  <img
                    src="https://via.placeholder.com/40x40/6366f1/ffffff?text=TT"
                    alt={user.channelName}
                    className="w-10 h-10 rounded-full mr-3"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white truncate">{video.title}</h3>
                    <p className="text-gray-400 text-sm truncate">{user.channelName}</p>
                    <p className="text-gray-400 text-sm">
                      {video.views} views • {video.timestamp}
                    </p>
                  </div>
                  <button className="p-1 rounded-full hover:bg-gray-600">
                    <MoreHorizontal className="h-5 w-5 text-gray-400" />
                  </button>
                </div>
                <div className="flex mt-2 space-x-4 text-gray-400">
                  <button 
                    onClick={() => handleLike(video.id)}
                    className={`flex items-center space-x-1 ${
                      video.userLiked ? 'text-white' : 'hover:text-white'
                    }`}
                  >
                    <ThumbsUp className={`h-4 w-4 ${video.userLiked ? 'fill-current' : ''}`} />
                    <span className="text-xs">{video.likes.toLocaleString()}</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-white">
                    <MessageCircle className="h-4 w-4" />
                    <span className="text-xs">Comments</span>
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
      )}
    </div>
  );
};

export default StreamSphereProfilePage;