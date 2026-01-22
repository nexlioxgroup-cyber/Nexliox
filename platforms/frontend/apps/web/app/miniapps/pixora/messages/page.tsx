'use client';

import { useState } from 'react';
import { Search, Phone, Video, MoreHorizontal, Send, Plus, User, Home, Compass, Instagram, Settings } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'other';
  timestamp: string;
  read: boolean;
}

interface Conversation {
  id: string;
  username: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  online: boolean;
  messages: Message[];
}

const mockConversations: Conversation[] = [
  {
    id: '1',
    username: 'johndoe',
    avatar: 'https://via.placeholder.com/40x40',
    lastMessage: 'Hey, how are you doing?',
    timestamp: '2m',
    unread: 2,
    online: true,
    messages: [
      { id: '1', text: 'Hey there!', sender: 'other', timestamp: '10:30 AM', read: true },
      { id: '2', text: 'Hi! How are you?', sender: 'me', timestamp: '10:32 AM', read: true },
      { id: '3', text: 'I\'m good, thanks for asking!', sender: 'other', timestamp: '10:33 AM', read: true },
      { id: '4', text: 'Want to meet up later?', sender: 'me', timestamp: '10:34 AM', read: true },
      { id: '5', text: 'Sure, where?', sender: 'other', timestamp: '10:35 AM', read: false },
    ]
  },
  {
    id: '2',
    username: 'janedoe',
    avatar: 'https://via.placeholder.com/40x40',
    lastMessage: 'Thanks for the help!',
    timestamp: '1h',
    unread: 0,
    online: false,
    messages: [
      { id: '1', text: 'Can you help me with this project?', sender: 'other', timestamp: '9:15 AM', read: true },
      { id: '2', text: 'Sure, what do you need?', sender: 'me', timestamp: '9:20 AM', read: true },
      { id: '3', text: 'I need to implement the new feature', sender: 'other', timestamp: '9:22 AM', read: true },
    ]
  },
  {
    id: '3',
    username: 'alexphoto',
    avatar: 'https://via.placeholder.com/40x40',
    lastMessage: 'Check out my new photos',
    timestamp: '3h',
    unread: 0,
    online: true,
    messages: [
      { id: '1', text: 'Just uploaded some new photos', sender: 'other', timestamp: '7:45 AM', read: true },
      { id: '2', text: 'They look amazing!', sender: 'me', timestamp: '8:00 AM', read: true },
    ]
  },
  {
    id: '4',
    username: 'sarahdesign',
    avatar: 'https://via.placeholder.com/40x40',
    lastMessage: 'Meeting tomorrow at 10am',
    timestamp: '5h',
    unread: 1,
    online: false,
    messages: [
      { id: '1', text: 'Are we still meeting tomorrow?', sender: 'other', timestamp: '6:30 AM', read: true },
      { id: '2', text: 'Yes, at 10am as planned', sender: 'me', timestamp: '6:35 AM', read: true },
    ]
  },
  {
    id: '5',
    username: 'mikecook',
    avatar: 'https://via.placeholder.com/40x40',
    lastMessage: 'Recipe for tonight?',
    timestamp: '1d',
    unread: 0,
    online: false,
    messages: [
      { id: '1', text: 'What are we cooking tonight?', sender: 'other', timestamp: 'Yesterday', read: true },
      { id: '2', text: 'How about pasta?', sender: 'me', timestamp: 'Yesterday', read: true },
    ]
  },
];

export default function PixoraMessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(mockConversations[0]);
  const [messageInput, setMessageInput] = useState('');
  const [activeTab, setActiveTab] = useState('messages');

  const handleSendMessage = () => {
    if (messageInput.trim() === '' || !activeConversation) return;
    
    const newMessage: Message = {
      id: (activeConversation.messages.length + 1).toString(),
      text: messageInput,
      sender: 'me',
      timestamp: 'Just now',
      read: false
    };
    
    const updatedConversations = conversations.map(conv => {
      if (conv.id === activeConversation.id) {
        return {
          ...conv,
          messages: [...conv.messages, newMessage],
          lastMessage: messageInput,
          timestamp: 'Just now'
        };
      }
      return conv;
    });
    
    setConversations(updatedConversations);
    setActiveConversation({
      ...activeConversation,
      messages: [...activeConversation.messages, newMessage]
    });
    setMessageInput('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Plus className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Search className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto flex h-[calc(100vh-57px)]">
        {/* Conversations List */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h1 className="text-xl font-semibold">Messages</h1>
          </div>
          
          <div className="p-3 bg-white">
            <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2">
              <Search className="h-5 w-5 text-gray-500 mr-2" />
              <input 
                type="text" 
                placeholder="Search" 
                className="bg-transparent w-full outline-none"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {conversations.map((conversation) => (
              <div 
                key={conversation.id}
                className={`flex items-center p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 ${
                  activeConversation?.id === conversation.id ? 'bg-gray-100' : ''
                }`}
                onClick={() => setActiveConversation(conversation)}
              >
                <div className="relative">
                  <img 
                    src={conversation.avatar} 
                    alt={conversation.username} 
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {conversation.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                
                <div className="ml-3 flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <h2 className="font-semibold truncate">{conversation.username}</h2>
                    <span className="text-xs text-gray-500">{conversation.timestamp}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-500 truncate">{conversation.lastMessage}</p>
                    {conversation.unread > 0 && (
                      <span className="bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {conversation.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="relative">
                    <img 
                      src={activeConversation.avatar} 
                      alt={activeConversation.username} 
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    {activeConversation.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div className="ml-3">
                    <h2 className="font-semibold">{activeConversation.username}</h2>
                    <p className="text-xs text-gray-500">
                      {activeConversation.online ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button className="p-2 rounded-full hover:bg-gray-100">
                    <Phone className="h-5 w-5" />
                  </button>
                  <button className="p-2 rounded-full hover:bg-gray-100">
                    <Video className="h-5 w-5" />
                  </button>
                  <button className="p-2 rounded-full hover:bg-gray-100">
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </div>
              </div>
              
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 bg-gray-100">
                <div className="space-y-4">
                  {activeConversation.messages.map((message) => (
                    <div 
                      key={message.id}
                      className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div 
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.sender === 'me' 
                            ? 'bg-blue-500 text-white rounded-br-none' 
                            : 'bg-white text-gray-800 rounded-bl-none'
                        }`}
                      >
                        <p>{message.text}</p>
                        <p className={`text-xs mt-1 ${message.sender === 'me' ? 'text-blue-100' : 'text-gray-500'}`}>
                          {message.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Message Input */}
              <div className="bg-white border-t border-gray-200 p-4">
                <div className="flex items-center">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Message..."
                    className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <button 
                    onClick={handleSendMessage}
                    className="ml-2 bg-blue-500 text-white rounded-full p-2 hover:bg-blue-600"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-100">
              <div className="text-center">
                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto" />
                <h3 className="text-lg font-medium mt-4">No conversation selected</h3>
                <p className="text-gray-500 mt-1">Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}