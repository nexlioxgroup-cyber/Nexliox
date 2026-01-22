'use client';

import { MoreVertical, MessageCircle, Users, Phone, Clock, Check, X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface StatusItem {
  id: string;
  name: string;
  avatar: string;
  time: string;
  views: number;
  isViewed: boolean;
  content: string;
}

const StatusViewer = () => {
  const [statusItems, setStatusItems] = useState<StatusItem[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      avatar: 'SJ',
      time: '2 hours ago',
      views: 24,
      isViewed: true,
      content: 'Just finished a great workout! 🏃‍♀️'
    },
    {
      id: '2',
      name: 'Alex Chen',
      avatar: 'AC',
      time: '4 hours ago',
      views: 18,
      isViewed: true,
      content: 'Working on a new project idea'
    },
    {
      id: '3',
      name: 'Family Group',
      avatar: 'FG',
      time: 'Yesterday',
      views: 5,
      isViewed: false,
      content: 'Family dinner tonight! 🍽️'
    },
    {
      id: '4',
      name: 'Mike Williams',
      avatar: 'MW',
      time: 'Yesterday',
      views: 12,
      isViewed: false,
      content: 'Beautiful sunset today! 🌅'
    },
    {
      id: '5',
      name: 'Emma Davis',
      avatar: 'ED',
      time: '2 days ago',
      views: 32,
      isViewed: true,
      content: 'Just finished reading an amazing book'
    }
  ]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentStatus = statusItems[currentIndex];

  // Simulate status timer
  useEffect(() => {
    if (isPaused || !currentStatus) return;

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          // Move to next status
          if (currentIndex < statusItems.length - 1) {
            setCurrentIndex(prevIndex => prevIndex + 1);
            setProgress(0);
          } else {
            // End of statuses
            clearInterval(timer);
          }
          return 0;
        }
        return prev + 1;
      });
    }, 50); // 5 seconds total per status (50ms * 100)

    return () => clearInterval(timer);
  }, [isPaused, currentIndex, statusItems.length]);

  const nextStatus = () => {
    if (currentIndex < statusItems.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setProgress(0);
    }
  };

  const prevStatus = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setProgress(0);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touchStartX = e.touches[0].clientX;
    const handleTouchMove = (moveEvent: TouchEvent) => {
      const touchX = moveEvent.touches[0].clientX;
      if (touchX < touchStartX - 50) {
        // Swipe left - next
        nextStatus();
        document.removeEventListener('touchmove', handleTouchMove);
      } else if (touchX > touchStartX + 50) {
        // Swipe right - previous
        prevStatus();
        document.removeEventListener('touchmove', handleTouchMove);
      }
    };
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
  };

  // Mark status as viewed when it's shown
  useEffect(() => {
    if (statusItems[currentIndex]?.isViewed === false) {
      setStatusItems(prev => 
        prev.map((item, index) => 
          index === currentIndex ? { ...item, isViewed: true } : item
        )
      );
    }
  }, [currentIndex, statusItems]);

  return (
    <div className="flex flex-col h-screen bg-black text-white">
      {/* Progress bars */}
      <div className="flex p-4 space-x-1">
        {statusItems.map((_, index) => (
          <div key={index} className="flex-1 h-1 bg-gray-700 rounded">
            <div 
              className={`h-full rounded ${
                index < currentIndex ? 'bg-white' : 
                index === currentIndex ? 'bg-blue-500' : 'bg-gray-600'
              }`}
              style={{ 
                width: index === currentIndex ? `${progress}%` : 
                      index < currentIndex ? '100%' : '0%'
              }}
            ></div>
          </div>
        ))}
      </div>

      {/* Header */}
      <header className="p-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold ${
            currentStatus.isViewed ? 'bg-gray-600' : 'bg-blue-500'
          }`}>
            {currentStatus.avatar}
          </div>
          <div>
            <h2 className="font-medium">{currentStatus.name}</h2>
            <p className="text-xs text-gray-400">{currentStatus.time}</p>
          </div>
        </div>
        <button className="p-2 rounded-full hover:bg-gray-800">
          <MoreVertical className="w-5 h-5" />
        </button>
      </header>

      {/* Status Content */}
      <div 
        className="flex-1 flex items-center justify-center p-8 relative"
        onClick={nextStatus}
        onTouchStart={handleTouchStart}
      >
        <div className="text-center">
          <div className="w-64 h-64 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center mx-auto mb-6">
            <div className="text-6xl">🌅</div>
          </div>
          <p className="text-xl">{currentStatus.content}</p>
        </div>

        {/* Navigation indicators */}
        <button 
          className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full hover:bg-gray-800"
          onClick={(e) => {
            e.stopPropagation();
            prevStatus();
          }}
        >
          <X className="w-6 h-6 rotate-45" />
        </button>
        <button 
          className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full hover:bg-gray-800"
          onClick={(e) => {
            e.stopPropagation();
            nextStatus();
          }}
        >
          <X className="w-6 h-6 -rotate-45" />
        </button>
      </div>

      {/* Status Controls */}
      <div className="p-6 flex justify-center">
        <div className="flex space-x-6">
          <button 
            className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center"
            onClick={() => setIsPaused(!isPaused)}
          >
            {isPaused ? <Check className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-gray-900 border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-blue-500">
          <Users className="w-6 h-6" />
          <span className="text-xs mt-1">Status</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default StatusViewer;