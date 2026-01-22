'use client';

import React, { useState } from 'react';
import { Search, MessageSquare, Users, Phone, Video, MoreVertical } from 'lucide-react';

interface Message {
  id: number;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  isGroup: boolean;
}

const MessageInbox = () => {
  const [activeTab, setActiveTab] = useState<'chats' | 'groups'>('chats');
  
  const messages: Message[] = [
    {
      id: 1,
      name: 'John Doe',
      avatar: '/placeholder-avatar.jpg',
      lastMessage: 'Hey, how are you doing?',
      time: '10:30 AM',
      unread: 2,
      isGroup: false
    },
    {
      id: 2,
      name: 'Marketing Team',
      avatar: '/placeholder-avatar.jpg',
      lastMessage: 'Sarah: Meeting at 2 PM',
      time: '9:15 AM',
      unread: 0,
      isGroup: true
    },
    {
      id: 3,
      name: 'Jane Smith',
      avatar: '/placeholder-avatar.jpg',
      lastMessage: 'Thanks for your help!',
      time: 'Yesterday',
      unread: 0,
      isGroup: false
    },
    {
      id: 4,
      name: 'Design Department',
      avatar: '/placeholder-avatar.jpg',
      lastMessage: 'New project files uploaded',
      time: 'Yesterday',
      unread: 5,
      isGroup: true
    },
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-gray-300 p-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">Messages</h1>
          <div className="flex space-x-2">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Search className="h-5 w-5" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>
        </div>
        
        <div className="flex border-b">
          <button 
            className={`pb-2 px-4 font-medium ${activeTab === 'chats' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'}`}
            onClick={() => setActiveTab('chats')}
          >
            <div className="flex items-center">
              <MessageSquare className="h-4 w-4 mr-1" />
              Chats
            </div>
          </button>
          <button 
            className={`pb-2 px-4 font-medium ${activeTab === 'groups' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'}`}
            onClick={() => setActiveTab('groups')}
          >
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              Groups
            </div>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {messages.map((message) => (
            <div key={message.id} className="p-4 hover:bg-gray-50 cursor-pointer flex items-center">
              <div className="relative">
                <img 
                  src={message.avatar} 
                  alt={message.name} 
                  className="w-12 h-12 rounded-full object-cover"
                />
                {message.isGroup && (
                  <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1">
                    <Users className="h-3 w-3 text-white" />
                  </div>
                )}
              </div>
              
              <div className="ml-3 flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold truncate">{message.name}</h3>
                  <span className="text-xs text-gray-500">{message.time}</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <p className="text-sm text-gray-600 truncate">{message.lastMessage}</p>
                  {message.unread > 0 && (
                    <span className="bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {message.unread}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MessageInbox;