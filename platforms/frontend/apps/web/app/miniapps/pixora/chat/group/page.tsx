'use client';

import { useState } from 'react';
import { Send, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, Phone, Video, Paperclip, Smile, Camera, MapPin, Heart, Bookmark, Users, X, Check } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: string;
  senderAvatar: string;
  timestamp: string;
  read: boolean;
  type: 'text' | 'image' | 'location';
}

interface GroupMember {
  id: string;
  username: string;
  avatar: string;
  online: boolean;
}

const mockGroupMembers: GroupMember[] = [
  { id: '1', username: 'johndoe', avatar: 'https://via.placeholder.com/40x40', online: true },
  { id: '2', username: 'janedoe', avatar: 'https://via.placeholder.com/40x40', online: true },
  { id: '3', username: 'alexphoto', avatar: 'https://via.placeholder.com/40x40', online: false },
  { id: '4', username: 'sarahdesign', avatar: 'https://via.placeholder.com/40x40', online: true },
];

const mockMessages: Message[] = [
  { id: '1', text: 'Hey everyone! How are you doing?', sender: 'johndoe', senderAvatar: 'https://via.placeholder.com/40x40', timestamp: '10:30 AM', read: true, type: 'text' },
  { id: '2', text: 'Hi John! I\'m doing great, thanks for asking!', sender: 'janedoe', senderAvatar: 'https://via.placeholder.com/40x40', timestamp: '10:32 AM', read: true, type: 'text' },
  { id: '3', text: 'I saw your latest post, it looks amazing!', sender: 'sarahdesign', senderAvatar: 'https://via.placeholder.com/40x40', timestamp: '10:33 AM', read: true, type: 'text' },
  { id: '4', text: 'Thank you! I put a lot of effort into it', sender: 'alexphoto', senderAvatar: 'https://via.placeholder.com/40x40', timestamp: '10:34 AM', read: true, type: 'text' },
  { id: '5', text: 'https://via.placeholder.com/300x300', sender: 'johndoe', senderAvatar: 'https://via.placeholder.com/40x40', timestamp: '10:35 AM', read: true, type: 'image' },
  { id: '6', text: 'Want to meet up later?', sender: 'janedoe', senderAvatar: 'https://via.placeholder.com/40x40', timestamp: '10:36 AM', read: true, type: 'text' },
  { id: '7', text: 'Sure, where?', sender: 'sarahdesign', senderAvatar: 'https://via.placeholder.com/40x40', timestamp: '10:37 AM', read: true, type: 'text' },
  { id: '8', text: 'Central Park at 3 PM?', sender: 'alexphoto', senderAvatar: 'https://via.placeholder.com/40x40', timestamp: '10:38 AM', read: true, type: 'text' },
  { id: '9', text: 'Sounds perfect!', sender: 'johndoe', senderAvatar: 'https://via.placeholder.com/40x40', timestamp: '10:39 AM', read: true, type: 'text' },
  { id: '10', text: '40.7812° N, 73.9665° W', sender: 'janedoe', senderAvatar: 'https://via.placeholder.com/40x40', timestamp: '10:40 AM', read: true, type: 'location' },
];

export default function PixoraGroupChatPage() {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [activeTab, setActiveTab] = useState('home');
  const [messageInput, setMessageInput] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [showMembers, setShowMembers] = useState(false);

  const handleSendMessage = () => {
    if (messageInput.trim() === '') return;
    
    const newMessage: Message = {
      id: (messages.length + 1).toString(),
      text: messageInput,
      sender: 'currentuser',
      senderAvatar: 'https://via.placeholder.com/40x40',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type: 'text'
    };
    
    setMessages([...messages, newMessage]);
    setMessageInput('');
  };

  const handleSendImage = () => {
    const newMessage: Message = {
      id: (messages.length + 1).toString(),
      text: 'https://via.placeholder.com/300x300',
      sender: 'currentuser',
      senderAvatar: 'https://via.placeholder.com/40x40',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type: 'image'
    };
    
    setMessages([...messages, newMessage]);
    setShowOptions(false);
  };

  const handleSendLocation = () => {
    const newMessage: Message = {
      id: (messages.length + 1).toString(),
      text: '40.7812° N, 73.9665° W',
      sender: 'currentuser',
      senderAvatar: 'https://via.placeholder.com/40x40',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type: 'location'
    };
    
    setMessages([...messages, newMessage]);
    setShowOptions(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <div className="relative mr-3">
              <div className="w-10 h-10 rounded-full overflow-hidden flex">
                {mockGroupMembers.slice(0, 2).map((member, index) => (
                  <div 
                    key={member.id} 
                    className={`${index === 1 ? '-ml-3' : ''} w-1/2 h-full`}
                  >
                    <img 
                      src={member.avatar} 
                      alt={member.username} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-semibold">Photography Group</h2>
              <p className="text-xs text-gray-500">
                {mockGroupMembers.filter(m => m.online).length} online
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Phone className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Video className="h-6 w-6" />
            </button>
            <button 
              className="p-2 rounded-full hover:bg-gray-100"
              onClick={() => setShowMembers(true)}
            >
              <Users className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <MoreHorizontal className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto flex flex-col h-[calc(100vh-57px)]">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-100">
          <div className="space-y-4">
            {messages.map((message) => (
              <div 
                key={message.id}
                className={`flex ${message.sender === 'currentuser' ? 'justify-end' : 'justify-start'}`}
              >
                {message.type === 'image' ? (
                  <div 
                    className={`max-w-xs lg:max-w-md rounded-2xl overflow-hidden ${
                      message.sender === 'currentuser' 
                        ? 'rounded-br-none bg-white' 
                        : 'rounded-bl-none bg-white'
                    }`}
                  >
                    <img 
                      src={message.text} 
                      alt="Shared image" 
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-2 text-xs text-gray-500 text-right">
                      {message.timestamp}
                    </div>
                  </div>
                ) : message.type === 'location' ? (
                  <div 
                    className={`max-w-xs lg:max-w-md rounded-2xl p-3 ${
                      message.sender === 'currentuser' 
                        ? 'rounded-br-none bg-blue-100' 
                        : 'rounded-bl-none bg-gray-200'
                    }`}
                  >
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 text-blue-500 mr-2" />
                      <span className="text-sm">{message.text}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1 text-right">
                      {message.timestamp}
                    </div>
                  </div>
                ) : (
                  <div 
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                      message.sender === 'currentuser' 
                        ? 'rounded-br-none bg-blue-500 text-white' 
                        : 'rounded-bl-none bg-white'
                    }`}
                  >
                    {message.sender !== 'currentuser' && (
                      <div className="flex items-center mb-1">
                        <img 
                          src={message.senderAvatar} 
                          alt={message.sender} 
                          className="w-6 h-6 rounded-full object-cover mr-2"
                        />
                        <span className="text-xs font-semibold">{message.sender}</span>
                      </div>
                    )}
                    <p>{message.text}</p>
                    <div className="text-xs mt-1 text-right">
                      <span className={message.sender === 'currentuser' ? 'text-blue-200' : 'text-gray-500'}>
                        {message.timestamp}
                      </span>
                      {message.sender === 'currentuser' && message.read && (
                        <span className="ml-1">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        {/* Message Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="flex items-center">
            <button 
              className="p-2 rounded-full hover:bg-gray-100 mr-2"
              onClick={() => setShowOptions(!showOptions)}
            >
              <Plus className="h-6 w-6" />
            </button>
            
            {showOptions && (
              <div className="absolute bottom-20 left-4 bg-white rounded-lg shadow-lg p-2 flex space-x-2">
                <button 
                  className="p-2 rounded-full hover:bg-gray-100"
                  onClick={handleSendImage}
                >
                  <Camera className="h-6 w-6" />
                </button>
                <button 
                  className="p-2 rounded-full hover:bg-gray-100"
                  onClick={handleSendLocation}
                >
                  <MapPin className="h-6 w-6" />
                </button>
              </div>
            )}
            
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
      </div>

      {/* Members Sidebar */}
      {showMembers && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
          <div className="bg-white w-80 h-full overflow-y-auto">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold">Group Members</h2>
              <button 
                className="p-2 rounded-full hover:bg-gray-100"
                onClick={() => setShowMembers(false)}
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {mockGroupMembers.map((member) => (
                  <div key={member.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="relative mr-3">
                        <img 
                          src={member.avatar} 
                          alt={member.username} 
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        {member.online && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold">{member.username}</p>
                        <p className="text-xs text-gray-500">
                          {member.online ? 'Online' : 'Offline'}
                        </p>
                      </div>
                    </div>
                    <button className="text-blue-500 font-semibold text-sm">Message</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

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