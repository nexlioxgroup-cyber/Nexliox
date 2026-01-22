'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Heart, MessageCircle, Share, MoreHorizontal, Plus } from 'lucide-react';

// Mock data for shorts
const mockShorts = [
  {
    id: '1',
    title: 'Quick React Tip',
    creator: 'React Masters',
    creatorAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=RM',
    thumbnail: 'https://via.placeholder.com/360x640/3b82f6/ffffff?text=React+Tip',
    likes: '125K',
    comments: '2.4K',
    shares: '1.2K',
    isLiked: false,
  },
  {
    id: '2',
    title: 'CSS Animation Trick',
    creator: 'CSS Wizard',
    creatorAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=CW',
    thumbnail: 'https://via.placeholder.com/360x640/ef4444/ffffff?text=CSS+Anim',
    likes: '89K',
    comments: '1.8K',
    shares: '850',
    isLiked: true,
  },
  {
    id: '3',
    title: 'JavaScript One-liner',
    creator: 'JS Pro',
    creatorAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=JP',
    thumbnail: 'https://via.placeholder.com/360x640/10b981/ffffff?text=JS+One',
    likes: '210K',
    comments: '4.2K',
    shares: '3.1K',
    isLiked: false,
  },
  {
    id: '4',
    title: 'TypeScript Tip',
    creator: 'TS Guru',
    creatorAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=TG',
    thumbnail: 'https://via.placeholder.com/360x640/8b5cf6/ffffff?text=TS+Tip',
    likes: '156K',
    comments: '3.1K',
    shares: '2.2K',
    isLiked: false,
  },
];

const StreamSphereShortsPage = () => {
  const [shorts] = useState(mockShorts);
  const [currentShortIndex, setCurrentShortIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const currentShort = shorts[currentShortIndex];

  useEffect(() => {
    setIsLiked(currentShort?.isLiked || false);
  }, [currentShort]);

  const handleLike = () => {
    setIsLiked(!isLiked);
  };

  const handleNext = () => {
    setCurrentShortIndex((prev) => (prev + 1) % shorts.length);
  };

  const handlePrev = () => {
    setCurrentShortIndex((prev) => (prev - 1 + shorts.length) % shorts.length);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="relative w-full max-w-md h-[800px] bg-black overflow-hidden rounded-xl">
        {/* Video Player */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-full h-full">
            <img
              src={currentShort.thumbnail}
              alt={currentShort.title}
              className="w-full h-full object-cover"
            />
            
            {/* Play/Pause overlay */}
            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center">
                <button 
                  onClick={togglePlay}
                  className="bg-white/20 backdrop-blur-sm rounded-full p-4 hover:bg-white/30 transition-colors"
                >
                  <Play className="h-12 w-12 text-white" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Top Navigation */}
        <div className="absolute top-0 left-0 right-0 z-10 p-4 flex justify-between items-center">
          <button className="text-white font-bold text-lg">Shorts</button>
          <div className="flex items-center space-x-4">
            <button className="text-white">
              <Plus className="h-6 w-6" />
            </button>
            <button className="text-white">
              <MessageCircle className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Bottom Info */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-4 bg-gradient-to-t from-black to-transparent">
          <div className="flex items-end">
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <img
                  src={currentShort.creatorAvatar}
                  alt={currentShort.creator}
                  className="w-8 h-8 rounded-full mr-2"
                />
                <span className="text-white font-medium">{currentShort.creator}</span>
                <button className="ml-4 bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1 rounded-full">
                  Follow
                </button>
              </div>
              <h3 className="text-white font-medium mb-2">{currentShort.title}</h3>
              <div className="flex space-x-4">
                <button className="flex items-center text-white">
                  <Heart className={`h-6 w-6 mr-1 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                  <span>{currentShort.likes}</span>
                </button>
                <button className="flex items-center text-white">
                  <MessageCircle className="h-6 w-6 mr-1" />
                  <span>{currentShort.comments}</span>
                </button>
                <button className="flex items-center text-white">
                  <Share className="h-6 w-6 mr-1" />
                  <span>{currentShort.shares}</span>
                </button>
              </div>
            </div>
            
            <div className="flex flex-col items-center ml-4">
              <button 
                onClick={handleLike}
                className="mb-4"
              >
                <Heart className={`h-8 w-8 ${isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`} />
              </button>
              <button className="mb-4">
                <MessageCircle className="h-8 w-8 text-white" />
              </button>
              <button className="mb-4">
                <Share className="h-8 w-8 text-white" />
              </button>
              <button className="mb-4">
                <MoreHorizontal className="h-8 w-8 text-white" />
              </button>
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                <img
                  src={currentShort.creatorAvatar}
                  alt={currentShort.creator}
                  className="w-6 h-6 rounded-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Volume Control */}
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10">
          <button 
            onClick={toggleMute}
            className="text-white p-2 rounded-full bg-black/50 backdrop-blur-sm"
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>

        {/* Navigation Controls */}
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
          <button 
            onClick={handlePrev}
            className="text-white p-2 rounded-full bg-black/50 backdrop-blur-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10">
          <button 
            onClick={handleNext}
            className="text-white p-2 rounded-full bg-black/50 backdrop-blur-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StreamSphereShortsPage;