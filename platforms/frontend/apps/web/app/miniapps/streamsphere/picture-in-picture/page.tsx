'use client';

import { useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Square, Maximize, Minimize, MoreHorizontal, ThumbsUp, MessageCircle, Share } from 'lucide-react';

const StreamSpherePictureInPicturePage = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(125); // 2:05 in seconds
  const [duration, setDuration] = useState(300); // 5:00 in seconds
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pipSize, setPipSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [videoTitle] = useState('Advanced React Patterns - Full Course');
  const [channelName] = useState('React Masters');
  const [viewCount] = useState('245K');

  // Simulate video progress
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 1;
          if (newTime >= duration) {
            setIsPlaying(false);
            return duration;
          }
          return newTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, duration]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const changePipSize = (size: 'small' | 'medium' | 'large') => {
    setPipSize(size);
  };

  // Format time as MM:SS
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className={`min-h-screen bg-gray-900 ${isFullscreen ? 'fixed inset-0 z-50' : 'p-4'}`}>
      <div className="max-w-6xl mx-auto">
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          {/* Video Player */}
          <div className={`relative bg-black ${isFullscreen ? 'aspect-video' : pipSize === 'small' ? 'aspect-video h-64' : pipSize === 'medium' ? 'aspect-video h-96' : 'aspect-video h-[32rem]'}`}>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="bg-gray-700 rounded-lg w-full h-full flex items-center justify-center">
                  <div className="text-white text-lg font-bold">Video Player (Picture-in-Picture Mode)</div>
                </div>
              </div>
            </div>
            
            {/* Video Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
              {/* Progress bar */}
              <div className="h-1 bg-gray-700 rounded-full mb-3">
                <div 
                  className="h-full bg-red-600 rounded-full" 
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                ></div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button 
                    onClick={togglePlay}
                    className="text-white hover:text-gray-300"
                  >
                    {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                  </button>
                  
                  <button 
                    onClick={toggleMute}
                    className="text-white hover:text-gray-300"
                  >
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </button>
                  
                  <div className="text-white text-sm">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => changePipSize(pipSize === 'small' ? 'medium' : pipSize === 'medium' ? 'large' : 'small')}
                    className="text-white hover:text-gray-300"
                  >
                    {pipSize === 'small' ? 'Small' : pipSize === 'medium' ? 'Medium' : 'Large'}
                  </button>
                  <button 
                    onClick={toggleFullscreen}
                    className="text-white hover:text-gray-300"
                  >
                    {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Video Info */}
          <div className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-xl font-bold text-white">{videoTitle}</h1>
                <div className="flex items-center mt-2">
                  <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white font-bold mr-3">
                    RM
                  </div>
                  <div>
                    <div className="text-white font-medium">{channelName}</div>
                    <div className="text-gray-400 text-sm">{viewCount} views</div>
                  </div>
                  <button className="ml-4 bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Subscribe
                  </button>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 ml-4">
                <div className="flex items-center bg-gray-700 rounded-full px-3 py-1">
                  <ThumbsUp className="h-4 w-4 text-gray-300 mr-1" />
                  <span className="text-gray-300 text-sm">2.4K</span>
                </div>
                <button className="bg-gray-700 hover:bg-gray-600 text-gray-300 p-2 rounded-full">
                  <Share className="h-4 w-4" />
                </button>
                <button className="bg-gray-700 hover:bg-gray-600 text-gray-300 p-2 rounded-full">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            <div className="mt-4 text-gray-300 text-sm">
              <p>
                Picture-in-Picture mode allows you to continue watching this video while using other apps or browsing the web. 
                The video player floats over other content, and you can resize it or move it around your screen.
              </p>
              <p className="mt-2">
                To exit Picture-in-Picture mode, click the close button or return to the full player.
              </p>
            </div>
          </div>
        </div>
        
        {/* PIP Controls */}
        <div className="mt-6 bg-gray-800 rounded-lg p-4">
          <h2 className="text-lg font-bold text-white mb-4">Picture-in-Picture Controls</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-700 p-4 rounded-lg">
              <h3 className="text-white font-medium mb-2">Resize</h3>
              <div className="flex space-x-2">
                <button 
                  onClick={() => changePipSize('small')}
                  className={`px-3 py-1 rounded-full text-sm ${pipSize === 'small' ? 'bg-red-600 text-white' : 'bg-gray-600 text-gray-200'}`}
                >
                  Small
                </button>
                <button 
                  onClick={() => changePipSize('medium')}
                  className={`px-3 py-1 rounded-full text-sm ${pipSize === 'medium' ? 'bg-red-600 text-white' : 'bg-gray-600 text-gray-200'}`}
                >
                  Medium
                </button>
                <button 
                  onClick={() => changePipSize('large')}
                  className={`px-3 py-1 rounded-full text-sm ${pipSize === 'large' ? 'bg-red-600 text-white' : 'bg-gray-600 text-gray-200'}`}
                >
                  Large
                </button>
              </div>
            </div>
            
            <div className="bg-gray-700 p-4 rounded-lg">
              <h3 className="text-white font-medium mb-2">Playback</h3>
              <div className="flex space-x-2">
                <button 
                  onClick={togglePlay}
                  className="bg-gray-600 hover:bg-gray-500 text-white p-2 rounded-full"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button 
                  onClick={toggleMute}
                  className="bg-gray-600 hover:bg-gray-500 text-white p-2 rounded-full"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </div>
            </div>
            
            <div className="bg-gray-700 p-4 rounded-lg">
              <h3 className="text-white font-medium mb-2">Exit PIP</h3>
              <button 
                onClick={() => window.close()}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-full"
              >
                Close PIP Window
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamSpherePictureInPicturePage;