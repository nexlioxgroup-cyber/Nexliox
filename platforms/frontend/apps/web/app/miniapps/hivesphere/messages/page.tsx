'use client';

import React, { useState, useEffect } from 'react';
import { MessageCircle, Search, Phone, Video, MoreHorizontal, Send, Paperclip, Smile, Clock } from 'lucide-react';

// Mock data for users and messages
const mockUsers = [
  {
    id: 'u1',
    username: 'u/tech_guru',
    fullName: 'Alex Johnson',
    lastSeen: '2 hours ago',
    isOnline: true,
    avatar: 'https://via.placeholder.com/40x40/6366f1/ffffff?text=AJ',
    lastMessage: 'Thanks for the advice on the new framework!',
    timestamp: '2 hours ago',
  },
  {
    id: 'u2',
    username: 'u/design_master',
    fullName: 'Sarah Williams',
    lastSeen: '5 minutes ago',
    isOnline: true,
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=SW',
    lastMessage: 'Check out the new design I made',
    timestamp: '15 minutes ago',
  },
  {
    id: 'u3',
    username: 'u/data_scientist',
    fullName: 'Michael Chen',
    lastSeen: '1 day ago',
    isOnline: false,
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=MC',
    lastMessage: 'Did you get a chance to review the data?',
    timestamp: '1 day ago',
  },
  {
    id: 'u4',
    username: 'u/newbie_dev',
    fullName: 'Jamie Smith',
    lastSeen: 'offline',
    isOnline: false,
    avatar: 'https://via.placeholder.com/40x40/f59e0b/ffffff?text=JS',
    lastMessage: 'Can you explain how this algorithm works?',
    timestamp: '3 days ago',
  },
];

const mockMessages = [
  {
    id: 'm1',
    senderId: 'u2',
    senderUsername: 'u/design_master',
    content: 'Hey there! How are you doing?',
    timestamp: '10:30 AM',
    isOwn: false,
  },
  {
    id: 'm2',
    senderId: 'me',
    senderUsername: 'u/current_user',
    content: 'Hi! I\'m doing great, thanks for asking. How about you?',
    timestamp: '10:32 AM',
    isOwn: true,
  },
  {
    id: 'm3',
    senderId: 'u2',
    senderUsername: 'u/design_master',
    content: 'I\'m good too! I wanted to share the new design I made for our project',
    timestamp: '10:33 AM',
    isOwn: false,
  },
  {
    id: 'm4',
    senderId: 'u2',
    senderUsername: 'u/design_master',
    content: 'Check it out when you have a moment',
    timestamp: '10:33 AM',
    isOwn: false,
  },
  {
    id: 'm5',
    senderId: 'me',
    senderUsername: 'u/current_user',
    content: 'Sure, I\'ll take a look. Could you send it over?',
    timestamp: '10:35 AM',
    isOwn: true,
  },
  {
    id: 'm6',
    senderId: 'u2',
    senderUsername: 'u/design_master',
    content: 'Just sent it! Let me know what you think',
    timestamp: '10:36 AM',
    isOwn: false,
  },
];

const MessagesPage = () => {
  const [users] = useState(mockUsers);
  const [messages, setMessages] = useState(mockMessages);
  const [selectedUser, setSelectedUser] = useState(mockUsers[1]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = () => {
    if (newMessage.trim() === '') return;

    const newMsg = {
      id: `m${messages.length + 1}`,
      senderId: 'me',
      senderUsername: 'u/current_user',
      content: newMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOwn: true,
    };

    setMessages([...messages, newMsg]);
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-[calc(100vh-120px)] bg-white border border-gray-300 rounded-lg overflow-hidden">
      {/* Users List */}
      <div className="w-1/3 border-r border-gray-300 flex flex-col">
        <div className="p-4 border-b border-gray-300">
          <h1 className="text-xl font-bold text-gray-900">Messages</h1>
          <div className="relative mt-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search messages..."
              className="w-full bg-gray-100 text-gray-900 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              className={`flex items-center p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 ${
                selectedUser.id === user.id ? 'bg-blue-50' : ''
              }`}
              onClick={() => setSelectedUser(user)}
            >
              <div className="relative mr-3">
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-12 h-12 rounded-full"
                />
                {user.isOnline && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between">
                  <h3 className="font-medium text-gray-900 truncate">{user.fullName}</h3>
                  <span className="text-xs text-gray-500">{user.timestamp}</span>
                </div>
                <p className="text-sm text-gray-600 truncate">{user.lastMessage}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="w-2/3 flex flex-col">
        {/* Chat Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-300">
          <div className="flex items-center">
            <div className="relative mr-3">
              <img
                src={selectedUser.avatar}
                alt={selectedUser.username}
                className="w-10 h-10 rounded-full"
              />
              {selectedUser.isOnline && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>
            <div>
              <h2 className="font-medium text-gray-900">{selectedUser.fullName}</h2>
              <p className="text-xs text-gray-500">
                {selectedUser.isOnline ? 'Online' : `Last seen ${selectedUser.lastSeen}`}
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Phone className="h-5 w-5 text-gray-600" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Video className="h-5 w-5 text-gray-600" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <MoreHorizontal className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.isOwn
                      ? 'bg-blue-500 text-white rounded-br-none'
                      : 'bg-white text-gray-800 rounded-bl-none border border-gray-300'
                  }`}
                >
                  <p>{message.content}</p>
                  <div className={`text-xs mt-1 ${message.isOwn ? 'text-blue-100' : 'text-gray-500'} text-right`}>
                    {message.timestamp}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Message Input */}
        <div className="p-4 border-t border-gray-300">
          <div className="flex items-center">
            <button className="p-2 text-gray-500 hover:text-gray-700 mr-1">
              <Paperclip className="h-5 w-5" />
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-700 mr-1">
              <Smile className="h-5 w-5" />
            </button>
            <div className="flex-1">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={`Message ${selectedUser.username}`}
                className="w-full border border-gray-300 rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={1}
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              className={`ml-2 p-2 rounded-full ${
                newMessage.trim()
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;