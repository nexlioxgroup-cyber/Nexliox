'use client';

import React, { useState } from 'react';
import { CircleUserRound, Plus, MoreHorizontal, Camera, Clock, UserPlus } from 'lucide-react';

// Mock data for statuses
const mockStatuses = [
  {
    id: '1',
    name: 'My Status',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=ME',
    time: 'Just now',
    isViewed: false,
    isMyStatus: true,
  },
  {
    id: '2',
    name: 'Alex Johnson',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=AJ',
    time: '2 hours ago',
    isViewed: false,
    isMyStatus: false,
  },
  {
    id: '3',
    name: 'Sarah Thompson',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=ST',
    time: '4 hours ago',
    isViewed: true,
    isMyStatus: false,
  },
  {
    id: '4',
    name: 'David Wilson',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=DW',
    time: 'Yesterday',
    isViewed: true,
    isMyStatus: false,
  },
  {
    id: '5',
    name: 'Emma Davis',
    avatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=ED',
    time: 'Yesterday',
    isViewed: false,
    isMyStatus: false,
  },
  {
    id: '6',
    name: 'Michael Brown',
    avatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=MB',
    time: '2 days ago',
    isViewed: true,
    isMyStatus: false,
  },
];

const mockStatusUpdates = [
  {
    id: '1',
    name: 'Alex Johnson',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=AJ',
    statusImage: 'https://via.placeholder.com/300x500/ef4444/ffffff?text=Status+Image',
    time: 'Just now',
  },
  {
    id: '2',
    name: 'Sarah Thompson',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=ST',
    statusImage: 'https://via.placeholder.com/300x500/10b981/ffffff?text=Status+Image',
    time: '2 hours ago',
  },
];

const PingloStatusPage = () => {
  const [statuses, setStatuses] = useState(mockStatuses);
  const [statusUpdates, setStatusUpdates] = useState(mockStatusUpdates);
  const [viewingStatus, setViewingStatus] = useState<any>(null);

  const handleAddStatus = () => {
    alert('Add status functionality would open camera/gallery');
  };

  const handleViewStatus = (status: any) => {
    if (!status.isMyStatus) {
      // Mark as viewed
      setStatuses(statuses.map(s => 
        s.id === status.id ? { ...s, isViewed: true } : s
      ));
    }
    setViewingStatus(status);
  };

  const closeStatusViewer = () => {
    setViewingStatus(null);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-4">
        {/* My Status */}
        <div className="mb-6">
          <div className="flex items-center mb-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-green-400 to-blue-500 p-0.5">
                <div className="w-full h-full rounded-full bg-white p-0.5">
                  <img 
                    src={statuses[0].avatar} 
                    alt="My Status" 
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
              </div>
              <button 
                className="absolute bottom-0 right-0 bg-green-600 rounded-full p-1 border-2 border-white"
                onClick={handleAddStatus}
              >
                <Plus className="h-4 w-4 text-white" />
              </button>
            </div>
            <div className="ml-4 flex-1">
              <h3 className="font-semibold">My Status</h3>
              <p className="text-sm text-gray-500">Tap to add status update</p>
            </div>
          </div>
        </div>

        {/* Recent Updates */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Recent Updates</h2>
          
          <div className="space-y-4">
            {statuses.slice(1).map(status => (
              <div 
                key={status.id} 
                className="flex items-center p-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                onClick={() => handleViewStatus(status)}
              >
                <div className="relative">
                  <div className={`w-12 h-12 rounded-full p-0.5 ${
                    status.isViewed ? 'bg-gray-300' : 'bg-gradient-to-tr from-green-400 to-blue-500'
                  }`}>
                    <div className="w-full h-full rounded-full bg-white p-0.5">
                      <img 
                        src={status.avatar} 
                        alt={status.name} 
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                  </div>
                  {!status.isViewed && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                
                <div className="ml-3 flex-1">
                  <h3 className="font-medium">{status.name}</h3>
                  <p className="text-sm text-gray-500">{status.time}</p>
                </div>
                
                <button className="p-2 rounded-full hover:bg-gray-200">
                  <MoreHorizontal className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Status Viewer Modal */}
      {viewingStatus && (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center" onClick={closeStatusViewer}>
          <div className="w-full h-full flex flex-col">
            {/* Status Header */}
            <div className="p-4 flex items-center justify-between bg-black bg-opacity-30 z-10">
              <div className="flex items-center">
                <img 
                  src={viewingStatus.avatar} 
                  alt={viewingStatus.name} 
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <h3 className="font-semibold text-white">{viewingStatus.name}</h3>
                  <p className="text-sm text-gray-300">{viewingStatus.time}</p>
                </div>
              </div>
              <button 
                className="text-white p-2"
                onClick={closeStatusViewer}
              >
                ✕
              </button>
            </div>
            
            {/* Status Content */}
            <div className="flex-1 flex items-center justify-center p-4">
              <img 
                src={viewingStatus.statusImage || 'https://via.placeholder.com/300x500/3b82f6/ffffff?text=Status+Image'} 
                alt="Status" 
                className="max-h-full max-w-full object-contain"
              />
            </div>
            
            {/* Status Controls */}
            <div className="p-4 flex justify-between bg-black bg-opacity-30 z-10">
              <button className="text-white p-2">
                <Camera className="h-6 w-6" />
              </button>
              <button className="text-white p-2">
                <UserPlus className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PingloStatusPage;