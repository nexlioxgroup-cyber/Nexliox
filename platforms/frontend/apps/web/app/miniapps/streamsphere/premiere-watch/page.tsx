'use client';

import { useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Fullscreen, Maximize, Minimize, ThumbsUp, MessageCircle, Share, MoreHorizontal } from 'lucide-react';

const StreamSpherePremiereWatchPage = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(300); // 5 minutes in seconds
  const [progress, setProgress] = useState(0);
  const [videoTitle] = useState('Upcoming Tech Trends 2024 - Premiere');
  const [channelName] = useState('Tech Insights');
  const [viewCount] = useState('12K');
  const [subscriberCount] = useState('245K');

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

  // Update progress percentage
  useEffect(() => {
    setProgress((currentTime / duration) * 100);
  }, [currentTime, duration]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const progressBar = e.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const newTime = pos * duration;
    setCurrentTime(newTime);
  };

  // Format time as MM:SS
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className={`min-h-screen bg-gray-900 ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      <div className="max-w-7xl mx-auto px-4">
        {/* Video Player */}
        <div className="relative bg-black aspect-video rounded-lg overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
            <div className="text-center">
              <div className="text-white text-2xl font-bold mb-2">Premiere Event</div>
              <div className="text-gray-300 mb-4">Upcoming Tech Trends 2024 - Starting Soon</div>
              <div className="text-gray-400">This video will start playing automatically when the premiere begins</div>
            </div>
          </div>
          
          {/* Video Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
            {/* Progress bar */}
            <div 
              className="h-1 bg-gray-700 rounded-full mb-3 cursor-pointer"
              onClick={handleProgressClick}
            >
              <div 
                className="h-full bg-red-600 rounded-full" 
                style={{ width: `${progress}%` }}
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
              
              <button 
                onClick={toggleFullscreen}
                className="text-white hover:text-gray-300"
              >
                {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Video Info */}
          <div className="lg:col-span-2">
            <h1 className="text-xl font-bold text-white">{videoTitle}</h1>
            
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white font-bold mr-3">
                  TI
                </div>
                <div>
                  <div className="text-white font-medium">{channelName}</div>
                  <div className="text-gray-400 text-sm">{subscriberCount} subscribers</div>
                </div>
                <button className="ml-6 bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Subscribe
                </button>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="flex items-center bg-gray-800 rounded-full px-3 py-1">
                  <ThumbsUp className="h-4 w-4 text-gray-300 mr-1" />
                  <span className="text-gray-300 text-sm">2.4K</span>
                </div>
                <button className="bg-gray-800 hover:bg-gray-700 text-gray-300 p-2 rounded-full">
                  <Share className="h-4 w-4" />
                </button>
                <button className="bg-gray-800 hover:bg-gray-700 text-gray-300 p-2 rounded-full">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            <div className="mt-4 p-4 bg-gray-800 rounded-lg">
              <div className="flex text-gray-300 text-sm mb-2">
                <span>{viewCount} views</span>
                <span className="mx-2">•</span>
                <span>Premiered 2 days ago</span>
              </div>
              <p className="text-gray-300 text-sm">
                Join us for our annual Tech Trends 2024 premiere! In this exclusive event, we'll explore the cutting-edge technologies that will shape the future. 
                From AI advancements to quantum computing, we'll break down the most important developments in an accessible way.
              </p>
            </div>
            
            {/* Comments Section */}
            <div className="mt-6">
              <h2 className="text-lg font-bold text-white mb-4">Comments</h2>
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
                    U
                  </div>
                  <div className="flex-1">
                    <input 
                      type="text" 
                      placeholder="Add a comment..." 
                      className="w-full bg-transparent text-white placeholder-gray-500 border-b border-gray-700 pb-2 focus:outline-none focus:border-white"
                    />
                  </div>
                </div>
              </div>
              
              <div className="mt-4 space-y-4">
                {[1, 2].map((id) => (
                  <div key={id} className="flex space-x-3">
                    <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-bold">
                      C{id}
                    </div>
                    <div className="flex-1">
                      <div className="bg-gray-800 rounded-lg p-3">
                        <div className="font-medium text-white">Commenter {id}</div>
                        <p className="text-gray-300 text-sm mt-1">
                          This looks amazing! Can't wait for the premiere. Tech trends are always so interesting to follow.
                        </p>
                        <div className="flex items-center mt-2 text-gray-500 text-xs">
                          <span>2 hours ago</span>
                          <button className="ml-4 flex items-center">
                            <ThumbsUp className="h-3 w-3 mr-1" />
                            <span>24</span>
                          </button>
                          <button className="ml-3 text-gray-400 hover:text-white">Reply</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Upcoming Videos */}
          <div>
            <h2 className="text-lg font-bold text-white mb-4">Upcoming</h2>
            <div className="space-y-3">
              {[1, 2, 3, 4].map((id) => (
                <div key={id} className="flex bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors cursor-pointer">
                  <div className="relative w-40 flex-shrink-0">
                    <div className="bg-gray-700 w-full aspect-video flex items-center justify-center">
                      <Play className="h-8 w-8 text-white opacity-70" />
                    </div>
                    <div className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white text-xs px-1 rounded">
                      PREMIERE
                    </div>
                  </div>
                  <div className="p-2 flex-1 min-w-0">
                    <h3 className="font-medium text-white text-sm line-clamp-2">Upcoming Tech Trends {2024 + id} - Premiere</h3>
                    <p className="text-gray-400 text-xs mt-1">Tech Insights</p>
                    <p className="text-gray-400 text-xs">Scheduled for {id} day{Math.abs(id) > 1 ? 's' : ''} from now</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamSpherePremiereWatchPage;