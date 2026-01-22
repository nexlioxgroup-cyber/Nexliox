'use client';

import { useState, useRef, useEffect } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, Volume2, VolumeX } from 'lucide-react';

interface Reel {
  id: string;
  username: string;
  avatar: string;
  videoUrl: string;
  thumbnail: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  timestamp: string;
  liked: boolean;
  saved: boolean;
}

const mockReels: Reel[] = [
  {
    id: '1',
    username: 'traveler_jane',
    avatar: 'https://via.placeholder.com/40x40',
    videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
    thumbnail: 'https://via.placeholder.com/300x500',
    caption: 'Exploring the mountains! #adventure #nature #travel',
    likes: 1200,
    comments: 45,
    shares: 23,
    saves: 120,
    timestamp: '3 hours ago',
    liked: false,
    saved: false,
  },
  {
    id: '2',
    username: 'foodie_mike',
    avatar: 'https://via.placeholder.com/40x40',
    videoUrl: 'https://sample-videos.com/video123/mp4/720/big_bucket_bunny_720p_1mb.mp4',
    thumbnail: 'https://via.placeholder.com/300x500',
    caption: 'Cooking my favorite pasta recipe! #cooking #food #recipe',
    likes: 2450,
    comments: 87,
    shares: 42,
    saves: 310,
    timestamp: '5 hours ago',
    liked: true,
    saved: true,
  },
  {
    id: '3',
    username: 'fitness_guru',
    avatar: 'https://via.placeholder.com/40x40',
    videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
    thumbnail: 'https://via.placeholder.com/300x500',
    caption: 'Quick workout routine for beginners! #fitness #workout #health',
    likes: 3200,
    comments: 120,
    shares: 67,
    saves: 240,
    timestamp: '1 day ago',
    liked: false,
    saved: false,
  },
];

export default function PixoraReelsViewerPage() {
  const [reels] = useState<Reel[]>(mockReels);
  const [activeTab, setActiveTab] = useState('reels');
  const [currentReelIndex, setCurrentReelIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const currentReel = reels[currentReelIndex];

  const handleLike = () => {
    // In a real app, this would update the reel's like status
  };

  const handleSave = () => {
    // In a real app, this would update the reel's save status
  };

  const goToNextReel = () => {
    setCurrentReelIndex((prevIndex) => (prevIndex + 1) % reels.length);
  };

  const goToPrevReel = () => {
    setCurrentReelIndex((prevIndex) => (prevIndex - 1 + reels.length) % reels.length);
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVideoEnd = () => {
    goToNextReel();
  };

  const resetHideControlsTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setShowControls(true);
    timeoutRef.current = setTimeout(() => {
      setShowControls(false);
    }, 3000);
  };

  useEffect(() => {
    resetHideControlsTimeout();
    
    const handleMouseMove = () => {
      resetHideControlsTimeout();
    };
    
    const handleTouchMove = () => {
      resetHideControlsTimeout();
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);
    
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Reel Viewer */}
      <div className="h-screen flex items-center justify-center relative">
        {/* Video Player */}
        <div className="relative w-full h-full max-w-md flex items-center justify-center">
          <video
            ref={videoRef}
            src={currentReel.videoUrl}
            autoPlay
            loop
            muted={isMuted}
            onClick={togglePlay}
            className="w-full h-full object-cover"
            onEnded={handleVideoEnd}
          />
          
          {/* Play/Pause Overlay */}
          {!isPlaying && (
            <button 
              className="absolute inset-0 flex items-center justify-center z-10"
              onClick={togglePlay}
            >
              <div className="bg-black/30 rounded-full p-4">
                {isPlaying ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </button>
          )}
          
          {/* Reel Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <img 
                  src={currentReel.avatar} 
                  alt={currentReel.username} 
                  className="w-10 h-10 rounded-full object-cover"
                />
                <span className="font-semibold">{currentReel.username}</span>
              </div>
              <button className="text-white">
                <MoreHorizontal className="h-6 w-6" />
              </button>
            </div>
            
            <p className="mb-3">{currentReel.caption}</p>
          </div>
          
          {/* Action Buttons */}
          <div className="absolute right-4 bottom-24 flex flex-col items-center space-y-6">
            <button 
              onClick={handleLike}
              className={currentReel.liked ? 'text-red-500' : 'text-white'}
            >
              {currentReel.liked ? <Heart className="h-8 w-8 fill-current" /> : <Heart className="h-8 w-8" />}
              <p className="text-xs text-center mt-1">{currentReel.likes}</p>
            </button>
            
            <button className="text-white">
              <MessageCircle className="h-8 w-8" />
              <p className="text-xs text-center mt-1">{currentReel.comments}</p>
            </button>
            
            <button className="text-white">
              <Send className="h-8 w-8" />
              <p className="text-xs text-center mt-1">{currentReel.shares}</p>
            </button>
            
            <button 
              onClick={handleSave}
              className={currentReel.saved ? 'text-white' : 'text-white'}
            >
              {currentReel.saved ? <Bookmark className="h-8 w-8 fill-current" /> : <Bookmark className="h-8 w-8" />}
              <p className="text-xs text-center mt-1">{currentReel.saves}</p>
            </button>
            
            <div className="w-8 h-8 rounded-full bg-gray-800/80 flex items-center justify-center">
              <img 
                src={currentReel.avatar} 
                alt={currentReel.username} 
                className="w-6 h-6 rounded-full object-cover"
              />
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="absolute top-0 left-0 right-0 h-1 flex">
            {reels.map((_, index) => (
              <div 
                key={index}
                className={`flex-1 h-full ${
                  index === currentReelIndex ? 'bg-white' : 'bg-gray-700'
                }`}
                style={{ width: `${100 / reels.length}%` }}
              />
            ))}
          </div>
          
          {/* Controls */}
          {showControls && (
            <div className="absolute top-4 left-0 right-0 flex justify-between px-4">
              <button 
                className="p-2 rounded-full bg-black/50"
                onClick={goToPrevReel}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <button 
                className="p-2 rounded-full bg-black/50"
                onClick={toggleMute}
              >
                {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
              </button>
            </div>
          )}
        </div>
        
        {/* Reel Index */}
        <div className="absolute top-1/2 left-4 transform -translate-y-1/2 text-white text-sm">
          {currentReelIndex + 1} / {reels.length}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800">
        <div className="max-w-md mx-auto flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}