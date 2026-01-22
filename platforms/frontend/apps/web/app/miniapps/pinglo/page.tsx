'use client';

import React, { useState } from 'react';
import { MessageCircle, Phone, Video, Search, MoreHorizontal, Check, CheckCheck, Clock } from 'lucide-react';

// Mock data for chats
const mockChats = [
  {
    id: '1',
    name: 'Alex Johnson',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=AJ',
    lastMessage: 'Hey, are we still meeting tomorrow?',
    time: '10:30 AM',
    unread: 2,
    online: true,
    lastSeen: 'online',
  },
  {
    id: '2',
    name: 'Team Project',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=T',
    lastMessage: 'Sarah: The report is ready for review',
    time: '9:45 AM',
    unread: 0,
    online: false,
    lastSeen: '2 hours ago',
  },
  {
    id: '3',
    name: 'Mom',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=M',
    lastMessage: 'Don\'t forget to pick up groceries',
    time: 'Yesterday',
    unread: 1,
    online: false,
    lastSeen: '5 days ago',
  },
  {
    id: '4',
    name: 'David Wilson',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=DW',
    lastMessage: 'Thanks for the help with the project!',
    time: 'Yesterday',
    unread: 0,
    online: true,
    lastSeen: 'online',
  },
  {
    id: '5',
    name: 'Tech Enthusiasts',
    avatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=T',
    lastMessage: 'Mike: This article is really insightful',
    time: 'Wed',
    unread: 5,
    online: false,
    lastSeen: 'last week',
  },
  {
    id: '6',
    name: 'Sarah Thompson',
    avatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=ST',
    lastMessage: 'See you at the conference',
    time: 'Tue',
    unread: 0,
    online: false,
    lastSeen: '2 weeks ago',
  },
];

const PingloHomePage = () => {
  const [chats] = useState(mockChats);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredChats = chats.filter(chat => 
    chat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chat.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Chat List */}
      <div className="divide-y divide-gray-200">
        {filteredChats.map(chat => (
          <div 
            key={chat.id} 
            className="flex items-center p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100"
          >
            <div className="relative">
              <img 
                src={chat.avatar} 
                alt={chat.name} 
                className="w-12 h-12 rounded-full"
              />
              {chat.online && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>
            
            <div className="ml-4 flex-1 min-w-0">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-900 truncate">{chat.name}</h3>
                <span className="text-xs text-gray-500">{chat.time}</span>
              </div>
              
              <div className="flex justify-between items-center mt-1">
                <p className="text-sm text-gray-500 truncate">{chat.lastMessage}</p>
                {chat.unread > 0 && (
                  <span className="bg-green-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {chat.unread}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PingloHomePage;