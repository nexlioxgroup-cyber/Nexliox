'use client';

import { useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Square, ChevronDown, ChevronUp, MoreHorizontal, ThumbsUp, MessageCircle, Share } from 'lucide-react';

const StreamSphereMiniplayerPage = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(125); // 2:05 in seconds
  const [duration, setDuration] = useState(300); // 5:00 in seconds
  const [isExpanded, setIsExpanded] = useState(false);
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

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  // Format time as MM:SS
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          {/* Video Player */}
          <div className="relative bg-black aspect-video">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="bg-gray-700 rounded-lg w-full h-full flex items-center justify-center">
                  <div className="text-white text-lg font-bold">Video Player</div>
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
                  <button className="text-white hover:text-gray-300">
                    <Square className="h-5 w-5" />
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
            
            {/* Expandable Description */}
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <div className="text-gray-300 text-sm">
                  <span>2 days ago</span>
                  <span className="mx-2">•</span>
                  <span>Auto-generated</span>
                </div>
                <button 
                  onClick={toggleExpand}
                  className="text-gray-400 hover:text-white flex items-center"
                >
                  {isExpanded ? 'Show less' : 'Show more'}
                  {isExpanded ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />}
                </button>
              </div>
              
              {isExpanded && (
                <div className="mt-2 text-gray-300 text-sm">
                  <p>
                    In this comprehensive course, we'll explore advanced React patterns that will take your skills to the next level. 
                    From compound components to state machines, we'll cover the patterns that professional React developers use daily.
                  </p>
                  <p className="mt-2">
                    Topics covered:
                  </p>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Compound Components</li>
                    <li>Render Props</li>
                    <li>Higher-Order Components</li>
                    <li>State Machines</li>
                    <li>Compound Components with Context</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Suggested Videos */}
        <div className="mt-6">
          <h2 className="text-xl font-bold text-white mb-4">Up Next</h2>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((id) => (
              <div key={id} className="flex bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors cursor-pointer">
                <div className="relative w-40 flex-shrink-0">
                  <div className="bg-gray-700 w-full aspect-video flex items-center justify-center">
                    <Play className="h-8 w-8 text-white opacity-70" />
                  </div>
                  <div className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white text-xs px-1 rounded">
                    15:{20 + id}
                  </div>
                </div>
                <div className="p-3 flex-1 min-w-0">
                  <h3 className="font-medium text-white text-sm line-clamp-2">Advanced React Patterns - Full Course Part {id}</h3>
                  <p className="text-gray-400 text-xs mt-1">React Masters</p>
                  <p className="text-gray-400 text-xs">245K views • 3 days ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamSphereMiniplayerPage;