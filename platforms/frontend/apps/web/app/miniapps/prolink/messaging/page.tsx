'use client';

import React, { useState } from 'react';
import { Search, Phone, Video, MoreVertical, Paperclip, Smile, Send, User, Users, MessageCircle } from 'lucide-react';

// Mock data for conversations
const mockConversations = [
  {
    id: 1,
    name: 'Alex Thompson',
    lastMessage: 'Thanks for the feedback on the proposal!',
    time: '2m ago',
    unread: 2,
    isGroup: false,
    avatar: '/placeholder-avatar.jpg',
  },
  {
    id: 2,
    name: 'Marketing Team',
    lastMessage: 'Sarah: The campaign launch is scheduled for next week',
    time: '1h ago',
    unread: 0,
    isGroup: true,
    avatar: '/placeholder-avatar.jpg',
  },
  {
    id: 3,
    name: 'Maria Rodriguez',
    lastMessage: 'Can we schedule a meeting for tomorrow?',
    time: '3h ago',
    unread: 0,
    isGroup: false,
    avatar: '/placeholder-avatar.jpg',
  },
  {
    id: 4,
    name: 'Product Development',
    lastMessage: 'Michael: I updated the requirements document',
    time: '5h ago',
    unread: 5,
    isGroup: true,
    avatar: '/placeholder-avatar.jpg',
  },
  {
    id: 5,
    name: 'David Wilson',
    lastMessage: 'The data analysis is complete',
    time: '1d ago',
    unread: 0,
    isGroup: false,
    avatar: '/placeholder-avatar.jpg',
  },
];

// Mock data for messages in a conversation
const mockMessages = [
  {
    id: 1,
    sender: 'You',
    content: 'Hi Alex, just wanted to follow up on the project proposal',
    time: '10:30 AM',
    isOwn: true,
  },
  {
    id: 2,
    sender: 'Alex Thompson',
    content: 'Hi! Yes, I received it. I have a few questions about the timeline',
    time: '10:32 AM',
    isOwn: false,
  },
  {
    id: 3,
    sender: 'You',
    content: 'Sure, what questions do you have?',
    time: '10:33 AM',
    isOwn: true,
  },
  {
    id: 4,
    sender: 'Alex Thompson',
    content: 'What\'s the expected delivery date for the first phase?',
    time: '10:35 AM',
    isOwn: false,
  },
  {
    id: 5,
    sender: 'You',
    content: 'We\'re targeting the end of next month for the first phase',
    time: '10:36 AM',
    isOwn: true,
  },
  {
    id: 6,
    sender: 'Alex Thompson',
    content: 'Thanks for the clarification. That works for us',
    time: '10:37 AM',
    isOwn: false,
  },
  {
    id: 7,
    sender: 'Alex Thompson',
    content: 'Thanks for the feedback on the proposal!',
    time: '10:40 AM',
    isOwn: false,
  },
];

export default function ProLinkMessagingPage() {
  const [conversations] = useState(mockConversations);
  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState('');
  const [activeConversation, setActiveConversation] = useState(conversations[0]);

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const newMsg = {
        id: messages.length + 1,
        sender: 'You',
        content: newMessage,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isOwn: true,
      };
      setMessages([...messages, newMsg]);
      setNewMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="max-w-6xl w-full mx-auto flex">
        {/* Sidebar - Conversations list */}
        <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h1 className="text-xl font-bold">Messaging</h1>
            <div className="relative mt-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search conversations"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div className="flex border-b border-gray-200">
            <button className="flex-1 py-3 font-medium border-b-2 border-blue-600 text-blue-600">
              Chats
            </button>
            <button className="flex-1 py-3 font-medium text-gray-500 hover:text-gray-700">
              Calls
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {conversations.map(conversation => (
              <div 
                key={conversation.id}
                className={`flex items-center p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                  activeConversation.id === conversation.id ? 'bg-blue-50' : ''
                }`}
                onClick={() => setActiveConversation(conversation)}
              >
                <div className="relative">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12" />
                  {conversation.isGroup && (
                    <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
                      <Users className="w-4 h-4 text-gray-600" />
                    </div>
                  )}
                </div>
                <div className="ml-3 flex-1 min-w-0">
                  <div className="flex justify-between">
                    <h3 className="font-semibold truncate">{conversation.name}</h3>
                    <span className="text-xs text-gray-500">{conversation.time}</span>
                  </div>
                  <div className="flex justify-between">
                    <p className="text-gray-600 text-sm truncate">{conversation.lastMessage}</p>
                    {conversation.unread > 0 && (
                      <span className="bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                        {conversation.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main chat area */}
        <div className="w-2/3 flex flex-col">
          {/* Chat header */}
          <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
            <div className="flex items-center">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
              <div className="ml-3">
                <h2 className="font-semibold">{activeConversation.name}</h2>
                <p className="text-gray-600 text-sm">Online</p>
              </div>
            </div>
            <div className="flex space-x-4">
              <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-full">
                <Phone className="w-5 h-5" />
              </button>
              <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-full">
                <Video className="w-5 h-5" />
              </button>
              <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-full">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-4 bg-gray-100 bg-opacity-50">
            <div className="space-y-4">
              {messages.map(message => (
                <div 
                  key={message.id} 
                  className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.isOwn 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white text-gray-800 rounded-tl-none'
                    }`}
                  >
                    <p>{message.content}</p>
                    <div className={`text-xs mt-1 ${message.isOwn ? 'text-blue-200' : 'text-gray-500'} text-right`}>
                      {message.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Message input */}
          <div className="bg-white border-t border-gray-200 p-4">
            <div className="flex items-center">
              <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-full mr-1">
                <Paperclip className="w-5 h-5" />
              </button>
              <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-full mr-1">
                <Smile className="w-5 h-5" />
              </button>
              <div className="flex-1">
                <textarea
                  placeholder="Type a message..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={1}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
              </div>
              <button 
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                className={`ml-2 p-2 rounded-full ${
                  newMessage.trim() 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'text-gray-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>Press Enter to send, Shift+Enter for new line</span>
              <span>End-to-end encrypted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}