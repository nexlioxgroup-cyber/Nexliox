'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Heart, MessageCircle, Share, MoreHorizontal, Pause, Play, Volume2, VolumeX, User } from 'lucide-react';

// Mock data for shorts
const mockShorts = [
  {
    id: '1',
    title: 'Quick cooking tip for busy mornings',
    channel: 'Cooking Hacks',
    channelAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=CH',
    views: '1.2M',
    likes: '45K',
    comments: '1.2K',
    shares: '890',
    videoUrl: 'https://example.com/short1.mp4',
    thumbnail: 'https://via.placeholder.com/360x640/ef4444/ffffff?text=Cooking+Tip',
  },
  {
    id: '2',
    title: 'Amazing life hack you need to try',
    channel: 'Life Hacks Pro',
    channelAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=LH',
    views: '890K',
    likes: '32K',
    comments: '980',
    shares: '650',
    videoUrl: 'https://example.com/short2.mp4',
    thumbnail: 'https://via.placeholder.com/360x640/10b981/ffffff?text=Life+Hack',
  },
  {
    id: '3',
    title: 'Fitness routine in just 5 minutes',
    channel: 'Fit Life',
    channelAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=FL',
    views: '2.1M',
    likes: '78K',
    comments: '2.1K',
    shares: '1.5K',
    videoUrl: 'https://example.com/short3.mp4',
    thumbnail: 'https://via.placeholder.com/360x640/8b5cf6/ffffff?text=Fitness',
  },
  {
    id: '4',
    title: 'DIY project for your home',
    channel: 'DIY Master',
    channelAvatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=DIY',
    views: '1.5M',
    likes: '56K',
    comments: '1.8K',
    shares: '1.2K',
    videoUrl: 'https://example.com/short4.mp4',
    thumbnail: 'https://via.placeholder.com/360x640/f97316/ffffff?text=DIY+Project',
  },
  {
    id: '5',
    title: 'Tech gadget that will blow your mind',
    channel: 'Tech Reviews',
    channelAvatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=TR',
    views: '3.2M',
    likes: '120K',
    comments: '4.5K',
    shares: '3.2K',
    videoUrl: 'https://example.com/short5.mp4',
    thumbnail: 'https://via.placeholder.com/360x640/06b6d4/ffffff?text=Tech+Gadget',
  },
];

const StreamSphereShortsViewerPage = () => {
  const [currentShortIndex, setCurrentShortIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState('trending');
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentShort = mockShorts[currentShortIndex];

  const handleNext = () => {
    if (currentShortIndex < mockShorts.length - 1) {
      setCurrentShortIndex(currentShortIndex + 1);
    } else {
      // Loop back to the first short
      setCurrentShortIndex(0);
    }
  };

  const handlePrev = () => {
    if (currentShortIndex > 0) {
      setCurrentShortIndex(currentShortIndex - 1);
    } else {
      // Go to the last short
      setCurrentShortIndex(mockShorts.length - 1);
    }
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  // Simulate video playback controls
  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying]);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 bg-black bg-opacity-80 z-10 p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">StreamSphere Shorts</h1>
        <div className="flex space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-800">
            <User className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="fixed top-16 left-0 right-0 bg-black z-10 flex justify-around py-3">
        {['trending', 'following', 'liked'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-medium ${
              activeTab === tab
                ? 'border-b-2 border-white text-white'
                : 'text-gray-400'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Shorts Content */}
      <div className="pt-32 pb-20">
        <div className="relative h-[calc(100vh-140px)] w-full max-w-md mx-auto">
          {/* Video Container */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-full h-full max-w-sm mx-auto">
              <img 
                src={currentShort.thumbnail} 
                alt={currentShort.title} 
                className="w-full h-full object-cover rounded-lg"
              />
              
              {/* Play/Pause Overlay */}
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <button 
                    onClick={togglePlay}
                    className="bg-white bg-opacity-30 rounded-full p-4 hover:bg-opacity-50 transition-all"
                  >
                    <Play className="h-12 w-12 text-white ml-1" />
                  </button>
                </div>
              )}
              
              {/* Video Info Overlay */}
              <div className="absolute bottom-20 left-4 right-4">
                <h2 className="text-white font-bold text-lg">{currentShort.title}</h2>
                <div className="flex items-center mt-2">
                  <img 
                    src={currentShort.channelAvatar} 
                    alt={currentShort.channel} 
                    className="w-8 h-8 rounded-full mr-2"
                  />
                  <span className="text-white">{currentShort.channel}</span>
                  <button className="ml-4 bg-white text-black px-3 py-1 rounded-full text-sm font-medium">
                    Follow
                  </button>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="absolute bottom-4 right-4 flex flex-col items-center space-y-6">
                <div className="flex flex-col items-center">
                  <button className="p-2 rounded-full bg-black bg-opacity-50">
                    <Heart className="h-6 w-6 text-white" />
                  </button>
                  <span className="text-white text-sm mt-1">{currentShort.likes}</span>
                </div>
                
                <div className="flex flex-col items-center">
                  <button className="p-2 rounded-full bg-black bg-opacity-50">
                    <MessageCircle className="h-6 w-6 text-white" />
                  </button>
                  <span className="text-white text-sm mt-1">{currentShort.comments}</span>
                </div>
                
                <div className="flex flex-col items-center">
                  <button className="p-2 rounded-full bg-black bg-opacity-50">
                    <Share className="h-6 w-6 text-white" />
                  </button>
                  <span className="text-white text-sm mt-1">{currentShort.shares}</span>
                </div>
                
                <div className="flex flex-col items-center">
                  <button className="p-2 rounded-full bg-black bg-opacity-50">
                    <User className="h-6 w-6 text-white" />
                  </button>
                  <span className="text-white text-sm mt-1">{currentShort.views}</span>
                </div>
              </div>
              
              {/* Play/Pause Controls */}
              <div className="absolute bottom-4 left-4 flex items-center space-x-4">
                <button 
                  onClick={togglePlay}
                  className="bg-black bg-opacity-50 rounded-full p-2"
                >
                  {isPlaying ? <Pause className="h-6 w-6 text-white" /> : <Play className="h-6 w-6 text-white ml-0.5" />}
                </button>
                
                <button 
                  onClick={toggleMute}
                  className="bg-black bg-opacity-50 rounded-full p-2"
                >
                  {isMuted ? <VolumeX className="h-6 w-6 text-white" /> : <Volume2 className="h-6 w-6 text-white" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="fixed bottom-4 left-0 right-0 flex justify-center space-x-8">
        <button 
          onClick={handlePrev}
          className="bg-white bg-opacity-20 rounded-full p-3"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        <button 
          onClick={handleNext}
          className="bg-white bg-opacity-20 rounded-full p-3"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default StreamSphereShortsViewerPage;