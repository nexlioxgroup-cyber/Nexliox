'use client';

import { Archive, Search, MoreVertical, MessageCircle, Users, Phone } from 'lucide-react';
import { useState } from 'react';

interface ArchivedChat {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  isGroup: boolean;
  avatar: string;
}

const ArchivedChats = () => {
  const [archivedChats, setArchivedChats] = useState<ArchivedChat[]>([
    {
      id: '1',
      name: 'Project Team',
      lastMessage: 'Meeting notes attached',
      time: 'Dec 28, 2025',
      unread: 0,
      isGroup: true,
      avatar: 'PT'
    },
    {
      id: '2',
      name: 'David Miller',
      lastMessage: 'Thanks for your help!',
      time: 'Dec 25, 2025',
      unread: 0,
      isGroup: false,
      avatar: 'DM'
    },
    {
      id: '3',
      name: 'Book Club',
      lastMessage: 'Next book discussion',
      time: 'Dec 20, 2025',
      unread: 0,
      isGroup: true,
      avatar: 'BC'
    },
    {
      id: '4',
      name: 'Lisa Anderson',
      lastMessage: 'See you tomorrow',
      time: 'Dec 18, 2025',
      unread: 0,
      isGroup: false,
      avatar: 'LA'
    },
    {
      id: '5',
      name: 'Old Work Group',
      lastMessage: 'Project completed',
      time: 'Dec 15, 2025',
      unread: 0,
      isGroup: true,
      avatar: 'OW'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const filteredChats = archivedChats.filter(chat => 
    chat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Archive className="w-6 h-6 text-gray-600" />
          <h1 className="text-xl font-semibold">Archived Chats</h1>
        </div>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Search Bar */}
      <div className="p-4 bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Search archived chats"
            className="w-full p-3 pl-10 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
        </div>
      </div>

      {/* Archived Chats List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {filteredChats.map((chat) => (
            <div key={chat.id} className="p-4 flex items-center space-x-4 hover:bg-gray-50 cursor-pointer">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                chat.isGroup ? 'bg-purple-500' : 'bg-blue-500'
              }`}>
                {chat.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <h2 className="font-semibold truncate">{chat.name}</h2>
                  <span className="text-xs text-gray-500">{chat.time}</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-sm text-gray-500 truncate">{chat.lastMessage}</p>
                  {chat.unread > 0 && (
                    <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
                      {chat.unread}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredChats.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <Archive className="w-16 h-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No archived chats</h3>
            <p className="text-gray-500 max-w-md">
              Chats you archive will appear here. To archive a chat, long press on it in your chat list and select "Archive".
            </p>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Users className="w-6 h-6" />
          <span className="text-xs mt-1">Communities</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default ArchivedChats;