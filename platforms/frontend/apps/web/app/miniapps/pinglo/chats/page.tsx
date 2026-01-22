'use client';

import { Search, Phone, Video, MoreVertical, MessageCircle, Users, PhoneCall } from 'lucide-react';
import { useState } from 'react';

interface Chat {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  isOnline: boolean;
  isGroup: boolean;
  avatar: string;
}

const ChatsList = () => {
  const [chats, setChats] = useState<Chat[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      lastMessage: 'Hey, how are you doing?',
      time: '10:30 AM',
      unread: 2,
      isOnline: true,
      isGroup: false,
      avatar: 'SJ'
    },
    {
      id: '2',
      name: 'Family Group',
      lastMessage: 'Mom: Dinner at 7pm',
      time: '9:45 AM',
      unread: 0,
      isOnline: false,
      isGroup: true,
      avatar: 'FG'
    },
    {
      id: '3',
      name: 'Alex Chen',
      lastMessage: 'Thanks for the help!',
      time: 'Yesterday',
      unread: 0,
      isOnline: false,
      isGroup: false,
      avatar: 'AC'
    },
    {
      id: '4',
      name: 'Work Team',
      lastMessage: 'Meeting in 10 minutes',
      time: 'Yesterday',
      unread: 5,
      isOnline: false,
      isGroup: true,
      avatar: 'WT'
    },
    {
      id: '5',
      name: 'Mike Williams',
      lastMessage: 'See you tomorrow',
      time: 'Wed',
      unread: 0,
      isOnline: true,
      isGroup: false,
      avatar: 'MW'
    },
    {
      id: '6',
      name: 'Emma Davis',
      lastMessage: 'Did you see the new design?',
      time: 'Tue',
      unread: 0,
      isOnline: false,
      isGroup: false,
      avatar: 'ED'
    },
    {
      id: '7',
      name: 'Tech Support',
      lastMessage: 'Your issue has been resolved',
      time: 'Mon',
      unread: 1,
      isOnline: false,
      isGroup: false,
      avatar: 'TS'
    },
    {
      id: '8',
      name: 'Book Club',
      lastMessage: 'Next book: The Midnight Library',
      time: 'Mon',
      unread: 0,
      isOnline: false,
      isGroup: true,
      avatar: 'BC'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const filteredChats = chats.filter(chat => 
    chat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
              U
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
          <h1 className="text-xl font-semibold">Chats</h1>
        </div>
        <div className="flex space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Phone className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Video className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="p-4 bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Search"
            className="w-full p-3 pl-10 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b">
        <button className="flex-1 py-4 text-center font-medium border-b-2 border-blue-500 text-blue-500">
          Chats
        </button>
        <button className="flex-1 py-4 text-center font-medium text-gray-500">
          Status
        </button>
        <button className="flex-1 py-4 text-center font-medium text-gray-500">
          Calls
        </button>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {filteredChats.map((chat) => (
            <div key={chat.id} className="p-4 flex items-center space-x-3 hover:bg-gray-50 cursor-pointer">
              <div className="relative">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                  chat.isGroup ? 'bg-purple-500' : 'bg-blue-500'
                }`}>
                  {chat.avatar}
                </div>
                {chat.isOnline && !chat.isGroup && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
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
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-blue-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Users className="w-6 h-6" />
          <span className="text-xs mt-1">Communities</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <PhoneCall className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default ChatsList;