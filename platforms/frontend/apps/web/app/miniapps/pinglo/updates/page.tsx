'use client';

import { Camera, MoreVertical, Plus, Clock, Check } from 'lucide-react';
import { useState } from 'react';

interface Status {
  id: string;
  name: string;
  time: string;
  isViewed: boolean;
  avatar: string;
}

const Updates = () => {
  const [statuses, setStatuses] = useState<Status[]>([
    {
      id: '1',
      name: 'Your Status',
      time: 'Tap to add status update',
      isViewed: false,
      avatar: '+'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      time: '2 hours ago',
      isViewed: true,
      avatar: 'SJ'
    },
    {
      id: '3',
      name: 'Alex Chen',
      time: '4 hours ago',
      isViewed: true,
      avatar: 'AC'
    },
    {
      id: '4',
      name: 'Family Group',
      time: 'Yesterday',
      isViewed: false,
      avatar: 'FG'
    },
    {
      id: '5',
      name: 'Mike Williams',
      time: 'Yesterday',
      isViewed: false,
      avatar: 'MW'
    },
    {
      id: '6',
      name: 'Emma Davis',
      time: '2 days ago',
      isViewed: true,
      avatar: 'ED'
    }
  ]);

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Updates</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Status List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {statuses.map((status) => (
            <div 
              key={status.id} 
              className={`p-4 flex items-center space-x-4 ${
                status.id === '1' ? 'hover:bg-gray-50 cursor-pointer' : ''
              }`}
            >
              <div className="relative">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-semibold ${
                  status.id === '1' 
                    ? 'bg-green-500 border-2 border-green-500' 
                    : status.isViewed 
                      ? 'bg-gray-300' 
                      : 'bg-blue-500 border-2 border-blue-500'
                }`}>
                  {status.avatar}
                </div>
                {!status.isViewed && status.id !== '1' && (
                  <div className="absolute bottom-0 right-0 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold">{status.name}</h2>
                <p className="text-sm text-gray-500">{status.time}</p>
              </div>
              {status.id === '1' && (
                <button className="p-2 rounded-full hover:bg-gray-100">
                  <Plus className="w-5 h-5 text-gray-600" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Status Views Section */}
        <div className="mt-8 px-4">
          <h2 className="text-lg font-semibold mb-4">Status Views</h2>
          <div className="bg-white rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium">Today</h3>
              <span className="text-sm text-gray-500">24 views</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="relative">
                  <div className="w-full aspect-square bg-gray-200 rounded-lg flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white">
                      {i + 1}
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                    <Check className="w-2 h-2 text-white" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <Camera className="w-6 h-6" />
          <span className="text-xs mt-1">Camera</span>
        </button>
        <button className="flex flex-col items-center text-blue-500">
          <Clock className="w-6 h-6" />
          <span className="text-xs mt-1">Status</span>
        </button>
      </div>
    </div>
  );
};

export default Updates;