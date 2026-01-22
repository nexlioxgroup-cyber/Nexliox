'use client';

import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, ThumbsUp, MessageCircle, Share, MoreHorizontal, Users, Heart, Send } from 'lucide-react';

// Mock data for live stream
const mockLiveStream = {
  id: '1',
  title: 'Live Coding: Building a Real-time Chat App with React and Node.js',
  channel: 'Live Coder',
  channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=LC',
  viewers: '2.4K',
  duration: '2:15:42',
  thumbnail: 'https://via.placeholder.com/800x450/ef4444/ffffff?text=Live+Stream',
  isLive: true,
  description: 'Join me as I build a real-time chat application from scratch. We\'ll use React for the frontend and Node.js with WebSockets for the backend.',
};

const mockChatMessages = [
  {
    id: '1',
    user: 'Tech Enthusiast',
    message: 'This is so cool! Can you explain the WebSocket implementation again?',
    timestamp: '2:15:30',
    isVerified: true,
  },
  {
    id: '2',
    user: 'React Beginner',
    message: 'I\'m learning so much from this stream!',
    timestamp: '2:15:25',
    isVerified: false,
  },
  {
    id: '3',
    user: 'Node Master',
    message: 'Great explanation of the authentication flow!',
    timestamp: '2:15:20',
    isVerified: true,
  },
  {
    id: '4',
    user: 'Web Dev Pro',
    message: 'Can you take a question about deployment?',
    timestamp: '2:15:15',
    isVerified: false,
  },
  {
    id: '5',
    user: 'Frontend Guru',
    message: 'The code is very clean and well-structured!',
    timestamp: '2:15:10',
    isVerified: true,
  },
];

const StreamSphereLiveStreamWatchPage = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState(mockChatMessages);
  const [viewerCount, setViewerCount] = useState(parseInt(mockLiveStream.viewers.replace('K', '000')));

  // Simulate live viewer count updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly increase or decrease viewer count slightly
      setViewerCount(prev => prev + Math.floor(Math.random() * 3) - 1);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (chatMessage.trim()) {
      const newMessage = {
        id: (chatMessages.length + 1).toString(),
        user: 'Current User', // In a real app, this would be the actual user
        message: chatMessage,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isVerified: false,
      };
      setChatMessages([newMessage, ...chatMessages]);
      setChatMessage('');
    }
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Player Section */}
        <div className="lg:col-span-2">
          <div className="bg-black rounded-lg overflow-hidden aspect-video relative">
            <img 
              src={mockLiveStream.thumbnail} 
              alt={mockLiveStream.title} 
              className="w-full h-full object-cover"
            />
            
            {/* Live Indicator */}
            <div className="absolute top-4 left-4 flex items-center">
              <div className="bg-red-600 rounded px-2 py-1 flex items-center">
                <div className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse"></div>
                <span className="text-white text-sm font-medium">LIVE</span>
              </div>
              <div className="ml-2 bg-black bg-opacity-50 rounded px-2 py-1">
                <span className="text-white text-sm">{mockLiveStream.duration}</span>
              </div>
            </div>
            
            <div className="absolute inset-0 flex items-center justify-center">
              {!isPlaying && (
                <button 
                  onClick={handlePlayPause}
                  className="bg-red-600 bg-opacity-80 rounded-full p-4 hover:bg-opacity-100 transition-all"
                >
                  <Play className="h-12 w-12 text-white ml-1" />
                </button>
              )}
            </div>
            
            {/* Video Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button onClick={handlePlayPause} className="text-white">
                    {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
                  </button>
                  <button onClick={handleMute} className="text-white">
                    {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                  </button>
                  <div className="w-32 bg-gray-600 rounded-full h-1.5">
                    <div className="bg-red-600 h-1.5 rounded-full" style={{ width: '30%' }}></div>
                  </div>
                  <span className="text-white text-sm">{mockLiveStream.duration}</span>
                </div>
                <button className="text-white">
                  <Maximize className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Stream Info */}
          <div className="mt-4">
            <h1 className="text-xl font-bold text-white">{mockLiveStream.title}</h1>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4">
              <div className="flex items-center">
                <img 
                  src={mockLiveStream.channelAvatar} 
                  alt={mockLiveStream.channel} 
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <p className="font-semibold text-white">{mockLiveStream.channel}</p>
                  <div className="flex items-center text-gray-400 text-sm">
                    <Users className="h-4 w-4 mr-1" />
                    <span>{viewerCount.toLocaleString()} watching now</span>
                  </div>
                </div>
                <button className="ml-4 bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-full text-sm font-medium">
                  Subscribe
                </button>
              </div>
              
              <div className="flex items-center mt-4 sm:mt-0 space-x-2">
                <button className="flex items-center bg-gray-800 rounded-full px-4 py-2 hover:bg-gray-700">
                  <Heart className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-white">Like</span>
                </button>
                <button className="flex items-center bg-gray-800 rounded-full px-4 py-2 hover:bg-gray-700">
                  <Share className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-white">Share</span>
                </button>
                <button className="p-2 rounded-full bg-gray-800 hover:bg-gray-700">
                  <MoreHorizontal className="h-5 w-5 text-gray-400" />
                </button>
              </div>
            </div>
            
            <div className="mt-4 bg-gray-800 rounded-lg p-4">
              <p className="text-gray-200">{mockLiveStream.description}</p>
            </div>
          </div>
        </div>
        
        {/* Live Chat Section */}
        <div className="bg-gray-900 rounded-lg p-4 h-[calc(100vh-200px)] flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-white">Live Chat</h2>
            <div className="flex items-center text-green-500">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
              <span className="text-sm">Live</span>
            </div>
          </div>
          
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto mb-4 space-y-3">
            {chatMessages.map((msg) => (
              <div key={msg.id} className="p-2 rounded hover:bg-gray-800">
                <div className="flex justify-between">
                  <div className="flex items-center">
                    <span className="font-semibold text-white mr-2">{msg.user}</span>
                    {msg.isVerified && (
                      <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <span className="text-gray-400 text-xs">{msg.timestamp}</span>
                </div>
                <p className="text-gray-300 text-sm">{msg.message}</p>
              </div>
            ))}
          </div>
          
          {/* Chat Input */}
          <form onSubmit={handleChatSubmit} className="flex">
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder="Send a message"
              className="flex-1 bg-gray-800 text-white rounded-l-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-red-600"
            />
            <button
              type="submit"
              disabled={!chatMessage.trim()}
              className={`bg-red-600 px-4 rounded-r-lg ${
                chatMessage.trim() ? 'hover:bg-red-700' : 'opacity-50 cursor-not-allowed'
              }`}
            >
              <Send className="h-5 w-5 text-white" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StreamSphereLiveStreamWatchPage;