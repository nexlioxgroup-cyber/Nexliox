'use client';

import { useState } from 'react';
import { Send, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, MessageCircle, Clock, Info } from 'lucide-react';

export default function PixoraVanishModePage() {
  const [activeTab, setActiveTab] = useState('home');
  const [vanishModeEnabled, setVanishModeEnabled] = useState(false);
  const [messages] = useState([
    { id: '1', text: 'Hey! This message will disappear after we stop chatting', sender: 'other', timestamp: '10:30 AM' },
    { id: '2', text: 'That\'s interesting! How does it work?', sender: 'me', timestamp: '10:31 AM' },
    { id: '3', text: 'All messages delete automatically when you leave the chat', sender: 'other', timestamp: '10:32 AM' },
  ]);
  const [messageInput, setMessageInput] = useState('');

  const toggleVanishMode = () => {
    setVanishModeEnabled(!vanishModeEnabled);
  };

  const handleSendMessage = () => {
    if (messageInput.trim() === '') return;
    console.log(`Sending message: ${messageInput}`);
    setMessageInput('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <div className="relative mr-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center">
                <span className="text-white font-semibold">JD</span>
              </div>
            </div>
            <div>
              <h2 className="font-semibold">Vanish Mode</h2>
              <p className="text-xs text-gray-500">
                {vanishModeEnabled ? 'Active - messages disappear' : 'Inactive'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              className={`p-2 rounded-full ${vanishModeEnabled ? 'bg-red-100 text-red-500' : 'hover:bg-gray-100'}`}
              onClick={toggleVanishMode}
            >
              <MessageCircle className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <MoreHorizontal className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Vanish Mode Banner */}
      {vanishModeEnabled && (
        <div className="bg-red-500 text-white text-center py-2">
          <div className="max-w-5xl mx-auto flex items-center justify-center">
            <Clock className="h-4 w-4 mr-2" />
            <span className="font-semibold">Vanish Mode Active</span>
            <Info className="h-4 w-4 ml-2" />
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto flex flex-col h-[calc(100vh-57px)]">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-100">
          <div className="max-w-lg mx-auto">
            {/* Info Message */}
            <div className="text-center mb-6">
              <div className="inline-block bg-white rounded-2xl px-4 py-2 text-sm text-gray-600">
                {vanishModeEnabled 
                  ? 'Messages will disappear after you leave this chat' 
                  : 'Turn on Vanish Mode to make messages disappear'}
              </div>
            </div>
            
            {/* Messages */}
            <div className="space-y-4">
              {messages.map((message) => (
                <div 
                  key={message.id}
                  className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                      message.sender === 'me' 
                        ? 'rounded-br-none bg-blue-500 text-white' 
                        : 'rounded-bl-none bg-white'
                    }`}
                  >
                    <p>{message.text}</p>
                    <div className="text-xs mt-1 text-right">
                      <span className={message.sender === 'me' ? 'text-blue-200' : 'text-gray-500'}>
                        {message.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Message Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="max-w-lg mx-auto flex items-center">
            <button 
              className="p-2 rounded-full hover:bg-gray-100 mr-2"
              onClick={toggleVanishMode}
            >
              {vanishModeEnabled ? (
                <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
                  <MessageCircle className="h-4 w-4 text-white" />
                </div>
              ) : (
                <MessageCircle className="h-6 w-6" />
              )}
            </button>
            
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder={vanishModeEnabled ? "Message (disappears after chat)" : "Turn on Vanish Mode"}
              className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              disabled={!vanishModeEnabled}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button 
              onClick={handleSendMessage}
              disabled={!vanishModeEnabled}
              className={`ml-2 rounded-full p-2 ${
                vanishModeEnabled 
                  ? 'bg-blue-500 text-white hover:bg-blue-600' 
                  : 'bg-gray-200 text-gray-400'
              }`}
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
          
          {/* Vanish Mode Info */}
          <div className="mt-3 text-center text-xs text-gray-500">
            {vanishModeEnabled ? (
              <div className="flex items-center justify-center">
                <Clock className="h-3 w-3 mr-1" />
                <span>Messages disappear after you leave the chat</span>
              </div>
            ) : (
              <div className="flex items-center justify-center">
                <MessageCircle className="h-3 w-3 mr-1" />
                <span>Turn on Vanish Mode to make messages disappear</span>
              </div>
            )}
          </div>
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