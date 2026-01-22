'use client';

import React, { useState } from 'react';
import { Users, Search, Plus, MoreHorizontal, MessageCircle, Clock, Check, CheckCheck } from 'lucide-react';

// Mock data for groups
const mockGroups = [
  {
    id: '1',
    name: 'Family Group',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=F',
    lastMessage: 'Mom: Dinner at 7pm tonight!',
    time: '10:30 AM',
    unread: 3,
    members: 6,
    isMuted: false,
  },
  {
    id: '2',
    name: 'Work Team',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=W',
    lastMessage: 'John: Meeting rescheduled to 3pm',
    time: '9:45 AM',
    unread: 0,
    members: 8,
    isMuted: false,
  },
  {
    id: '3',
    name: 'College Friends',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=C',
    lastMessage: 'Sarah: Anyone free this weekend?',
    time: 'Yesterday',
    unread: 1,
    members: 12,
    isMuted: true,
  },
  {
    id: '4',
    name: 'Book Club',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=B',
    lastMessage: 'Mike: Finished the book, thoughts?',
    time: 'Wed',
    unread: 0,
    members: 7,
    isMuted: false,
  },
  {
    id: '5',
    name: 'Hiking Enthusiasts',
    avatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=H',
    lastMessage: 'Alex: New trail suggestions?',
    time: 'Tue',
    unread: 2,
    members: 15,
    isMuted: false,
  },
  {
    id: '6',
    name: 'Tech Innovators',
    avatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=T',
    lastMessage: 'Emma: Check out this new framework',
    time: 'Mon',
    unread: 0,
    members: 20,
    isMuted: false,
  },
];

const PingloGroupsPage = () => {
  const [groups, setGroups] = useState(mockGroups);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('chats'); // 'chats', 'new'

  const filteredGroups = groups.filter(group => 
    group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleMuteToggle = (id: string) => {
    setGroups(groups.map(group => 
      group.id === id ? { ...group, isMuted: !group.isMuted } : group
    ));
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-white">
        <button
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'chats' ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('chats')}
        >
          Groups
        </button>
        <button
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'new' ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('new')}
        >
          New Group
        </button>
      </div>

      {activeTab === 'chats' ? (
        <>
          {/* Search Bar */}
          <div className="p-3 border-b border-gray-200 bg-white">
            <div className="relative">
              <input
                type="text"
                placeholder="Search groups..."
                className="w-full bg-gray-100 text-gray-900 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-green-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>

          {/* Groups List */}
          <div className="divide-y divide-gray-200">
            {filteredGroups.map(group => (
              <div 
                key={group.id} 
                className="flex items-center p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100"
              >
                <div className="relative">
                  <img 
                    src={group.avatar} 
                    alt={group.name} 
                    className="w-12 h-12 rounded-full"
                  />
                </div>
                
                <div className="ml-4 flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-gray-900 truncate">{group.name}</h3>
                    <span className="text-xs text-gray-500">{group.time}</span>
                  </div>
                  
                  <div className="flex justify-between items-center mt-1">
                    <p className="text-sm text-gray-500 truncate">{group.lastMessage}</p>
                    <div className="flex items-center space-x-1">
                      {group.isMuted && <span className="text-xs text-gray-500">🔇</span>}
                      {group.unread > 0 && (
                        <span className="bg-green-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {group.unread}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center mt-1">
                    <Users className="h-3 w-3 text-gray-400 mr-1" />
                    <span className="text-xs text-gray-500">{group.members} members</span>
                  </div>
                </div>
                
                <div className="ml-2 flex items-center space-x-2">
                  <button 
                    className="p-1 rounded-full hover:bg-gray-200"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMuteToggle(group.id);
                    }}
                  >
                    {group.isMuted ? '🔔' : '🔇'}
                  </button>
                  <button className="p-1 rounded-full hover:bg-gray-200">
                    <MoreHorizontal className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        // New Group Form
        <div className="p-4 bg-white">
          <h2 className="text-xl font-bold mb-4">Create New Group</h2>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Group Icon</label>
            <div className="flex items-center">
              <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mr-4">
                <span className="text-2xl">📷</span>
              </div>
              <button className="text-green-600 hover:text-green-800 text-sm">
                Choose Photo
              </button>
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Group Name</label>
            <input
              type="text"
              placeholder="Enter group name"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Group Description (Optional)</label>
            <textarea
              placeholder="Enter group description"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              rows={3}
            />
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Add Participants</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search contacts..."
                className="w-full border border-gray-300 rounded-lg px-4 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            
            <div className="mt-4 max-h-60 overflow-y-auto">
              <div className="space-y-2">
                {['Alex Johnson', 'Sarah Thompson', 'David Wilson', 'Emma Davis', 'Michael Brown'].map((name, index) => (
                  <div key={index} className="flex items-center p-2 hover:bg-gray-100 rounded">
                    <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white mr-3">
                      {name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{name}</div>
                    </div>
                    <button className="text-green-600">
                      <Check className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <button className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700">
            Create Group
          </button>
        </div>
      )}
    </div>
  );
};

export default PingloGroupsPage;