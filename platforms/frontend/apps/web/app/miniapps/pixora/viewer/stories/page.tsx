'use client';

import { useState, useEffect } from 'react';
import { Send, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, X } from 'lucide-react';

interface Story {
  id: string;
  username: string;
  avatar: string;
  items: StoryItem[];
  seen: boolean;
}

interface StoryItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  duration?: number;
}

const mockStories: Story[] = [
  {
    id: '1',
    username: 'your_story',
    avatar: 'https://via.placeholder.com/40x40',
    items: [
      { id: '1', type: 'image', url: 'https://via.placeholder.com/400x700', duration: 5000 },
      { id: '2', type: 'image', url: 'https://via.placeholder.com/400x700', duration: 5000 },
    ],
    seen: false,
  },
  {
    id: '2',
    username: 'johndoe',
    avatar: 'https://via.placeholder.com/40x40',
    items: [
      { id: '1', type: 'image', url: 'https://via.placeholder.com/400x700', duration: 5000 },
      { id: '2', type: 'video', url: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4', duration: 10000 },
      { id: '3', type: 'image', url: 'https://via.placeholder.com/400x700', duration: 5000 },
    ],
    seen: false,
  },
  {
    id: '3',
    username: 'janedoe',
    avatar: 'https://via.placeholder.com/40x40',
    items: [
      { id: '1', type: 'image', url: 'https://via.placeholder.com/400x700', duration: 5000 },
    ],
    seen: true,
  },
  {
    id: '4',
    username: 'alexphoto',
    avatar: 'https://via.placeholder.com/40x40',
    items: [
      { id: '1', type: 'image', url: 'https://via.placeholder.com/400x700', duration: 5000 },
      { id: '2', type: 'image', url: 'https://via.placeholder.com/400x700', duration: 5000 },
      { id: '3', type: 'image', url: 'https://via.placeholder.com/400x700', duration: 5000 },
    ],
    seen: false,
  },
];

export default function PixoraStoriesViewerPage() {
  const [stories] = useState<Story[]>(mockStories);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
  
  const activeStory = stories[activeStoryIndex];
  const activeItem = activeStory.items[activeItemIndex];
  const itemDuration = activeItem.duration || 5000;

  // Function to move to the next story item
  const goToNextItem = () => {
    if (activeItemIndex < activeStory.items.length - 1) {
      setActiveItemIndex(prev => prev + 1);
      setProgress(0);
    } else {
      goToNextStory();
    }
  };

  // Function to move to the previous story item
  const goToPrevItem = () => {
    if (activeItemIndex > 0) {
      setActiveItemIndex(prev => prev - 1);
      setProgress(0);
    } else {
      goToPrevStory();
    }
  };

  // Function to move to the next story
  const goToNextStory = () => {
    if (activeStoryIndex < stories.length - 1) {
      setActiveStoryIndex(prev => prev + 1);
      setActiveItemIndex(0);
      setProgress(0);
    } else {
      // End of stories, navigate away
      console.log('End of stories');
    }
  };

  // Function to move to the previous story
  const goToPrevStory = () => {
    if (activeStoryIndex > 0) {
      setActiveStoryIndex(prev => prev - 1);
      setActiveItemIndex(0);
      setProgress(0);
    }
  };

  // Function to handle progress
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          goToNextItem();
          return 0;
        }
        return prev + 100 / (itemDuration / 100);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeStoryIndex, activeItemIndex, isPaused, itemDuration]);

  // Function to handle user interaction to pause/resume
  const handleInteraction = () => {
    setIsPaused(true);
    if (timer) {
      clearTimeout(timer);
    }
  };

  const handleInteractionEnd = () => {
    setIsPaused(false);
  };

  // Function to handle tap on left side (previous)
  const handleLeftTap = () => {
    handleInteraction();
    goToPrevItem();
    const newTimer = setTimeout(() => {
      setIsPaused(false);
    }, 300);
    setTimer(newTimer);
  };

  // Function to handle tap on right side (next)
  const handleRightTap = () => {
    handleInteraction();
    goToNextItem();
    const newTimer = setTimeout(() => {
      setIsPaused(false);
    }, 300);
    setTimer(newTimer);
  };

  // Function to handle tap on center (pause/resume)
  const handleCenterTap = () => {
    setIsPaused(!isPaused);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [timer]);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Story Viewer */}
      <div className="h-screen flex flex-col">
        {/* Top Bar */}
        <div className="flex items-center justify-between p-4 z-10">
          <div className="flex items-center">
            <img 
              src={activeStory.avatar} 
              alt={activeStory.username} 
              className="w-8 h-8 rounded-full object-cover mr-2"
            />
            <span className="font-semibold">{activeStory.username}</span>
            <span className="text-xs text-gray-400 ml-2">2h</span>
          </div>
          <button className="p-1">
            <MoreHorizontal className="h-6 w-6" />
          </button>
        </div>

        {/* Progress Bars */}
        <div className="flex px-4 space-x-1">
          {activeStory.items.map((_, index) => (
            <div key={index} className="flex-1 h-0.5 bg-gray-700">
              <div 
                className={`h-full ${
                  index < activeItemIndex 
                    ? 'bg-white' 
                    : index === activeItemIndex 
                      ? 'bg-white' 
                      : 'bg-gray-700'
                }`}
                style={{
                  width: index < activeItemIndex 
                    ? '100%' 
                    : index === activeItemIndex 
                      ? `${progress}%` 
                      : '0%'
                }}
              />
            </div>
          ))}
        </div>

        {/* Story Content */}
        <div 
          className="flex-1 relative"
          onClick={handleCenterTap}
        >
          {/* Left Tap Area (Previous) */}
          <div 
            className="absolute left-0 top-0 bottom-0 w-1/3 z-10"
            onClick={handleLeftTap}
          />
          
          {/* Right Tap Area (Next) */}
          <div 
            className="absolute right-0 top-0 bottom-0 w-2/3 z-10"
            onClick={handleRightTap}
          />
          
          {/* Story Media */}
          <div className="w-full h-full flex items-center justify-center">
            {activeItem.type === 'image' ? (
              <img 
                src={activeItem.url} 
                alt="Story" 
                className="w-full h-full object-contain max-h-[70vh]"
              />
            ) : (
              <video 
                src={activeItem.url} 
                autoPlay={!isPaused}
                muted
                loop
                className="w-full h-full object-contain max-h-[70vh]"
              />
            )}
          </div>
          
          {/* Pause/Play Indicator */}
          {isPaused && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-black/50 rounded-full p-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 flex justify-between items-center">
          <div className="flex items-center">
            <input 
              type="text" 
              placeholder="Send message..." 
              className="bg-gray-800 rounded-full px-4 py-2 text-sm w-64 focus:outline-none focus:ring-1 focus:ring-white"
            />
            <button className="ml-2 p-2 bg-gray-800 rounded-full">
              <Send className="h-5 w-5" />
            </button>
          </div>
          <button className="p-2 bg-gray-800 rounded-full">
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800">
        <div className="max-w-md mx-auto flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeStoryIndex === 0 ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveStoryIndex(0)}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeStoryIndex === 1 ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveStoryIndex(1)}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeStoryIndex === 2 ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveStoryIndex(2)}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeStoryIndex === 3 ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveStoryIndex(3)}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeStoryIndex === 4 ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveStoryIndex(4)}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}