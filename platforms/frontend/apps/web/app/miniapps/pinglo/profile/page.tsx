'use client';

import React, { useState } from 'react';
import { MessageCircle, Phone, Video, Search, MoreHorizontal, Check, CheckCheck, Clock, Settings, User, MapPin, Calendar, Mail, Camera } from 'lucide-react';

// Mock data for user profile
const userProfile = {
  name: 'Alex Johnson',
  status: 'Available',
  phone: '+1 (555) 123-4567',
  about: 'Software engineer | Tech enthusiast | Love connecting with people',
  location: 'San Francisco, CA',
  joinDate: 'March 2020',
  lastSeen: 'online',
  verified: true,
};

// Mock data for user's chats
const mockChats = [
  { 
    id: '1', 
    name: 'Tech Enthusiasts',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=T',
    lastMessage: 'Alex: The new feature is working great!',
    time: '10:30 AM',
    unread: 2,
    online: true,
    lastSeen: 'online',
  },
  { 
    id: '2', 
    name: 'Family Group',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=F',
    lastMessage: 'Mom: Don\'t forget dinner tomorrow',
    time: '9:45 AM',
    unread: 0,
    online: false,
    lastSeen: '2 hours ago',
  },
  { 
    id: '3', 
    name: 'David Wilson',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=DW',
    lastMessage: 'Thanks for the help with the project!',
    time: 'Yesterday',
    unread: 1,
    online: true,
    lastSeen: 'online',
  },
];

const PingloProfilePage = () => {
  const [user] = useState(userProfile);
  const [chats] = useState(mockChats);
  const [activeTab, setActiveTab] = useState('info');
  const [isOnline, setIsOnline] = useState(true);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="bg-white rounded-lg border border-gray-300 mb-6">
        <div className="p-6">
          <div className="flex flex-col md:flex-row items-center">
            <div className="relative mb-4 md:mb-0 md:mr-6">
              <img 
                src="https://via.placeholder.com/150x150/6366f1/ffffff?text=AJ" 
                alt={user.name} 
                className="w-32 h-32 rounded-full"
              />
              <div className={`absolute bottom-0 right-0 w-6 h-6 rounded-full border-2 border-white ${
                isOnline ? 'bg-green-500' : 'bg-gray-400'
              }`}></div>
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center mb-2">
                <h1 className="text-2xl font-bold mr-4">{user.name}</h1>
                {user.verified && (
                  <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full inline-flex items-center">
                    <Check className="h-3 w-3 mr-1" />
                    Verified
                  </span>
                )}
              </div>
              
              <p className="text-gray-600 mb-2">{user.status}</p>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-4">
                <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">
                  {user.lastSeen}
                </span>
                <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">
                  {user.phone}
                </span>
              </div>
              
              <div className="flex justify-center md:justify-start space-x-3">
                <button className="p-3 bg-green-600 hover:bg-green-700 rounded-full text-white">
                  <Phone className="h-5 w-5" />
                </button>
                <button className="p-3 bg-green-600 hover:bg-green-700 rounded-full text-white">
                  <Video className="h-5 w-5" />
                </button>
                <button className="p-3 bg-gray-200 hover:bg-gray-300 rounded-full text-gray-700">
                  <MessageCircle className="h-5 w-5" />
                </button>
                <button className="p-3 bg-gray-200 hover:bg-gray-300 rounded-full text-gray-700">
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col lg:flex-row">
        {/* Left Sidebar */}
        <div className="lg:w-1/4 mb-6 lg:mb-0 lg:pr-6">
          <div className="bg-white rounded-lg border border-gray-300 p-6 mb-4">
            <h3 className="font-bold text-lg mb-4">About</h3>
            <div className="space-y-3">
              <div className="flex items-start">
                <User className="h-5 w-5 text-gray-500 mr-3 mt-0.5" />
                <p className="text-gray-700">{user.about}</p>
              </div>
              <div className="flex items-center">
                <MapPin className="h-5 w-5 text-gray-500 mr-3" />
                <p className="text-gray-700">{user.location}</p>
              </div>
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-500 mr-3" />
                <p className="text-gray-700">Joined {user.joinDate}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-300 p-6">
            <h3 className="font-bold text-lg mb-4">Recent Chats</h3>
            <div className="space-y-3">
              {chats.map(chat => (
                <div key={chat.id} className="flex items-center p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                  <div className="relative mr-3">
                    <img 
                      src={chat.avatar} 
                      alt={chat.name} 
                      className="w-10 h-10 rounded-full"
                    />
                    {chat.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{chat.name}</p>
                    <p className="text-sm text-gray-500 truncate">{chat.lastMessage}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="lg:w-3/4">
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-300 mb-6">
            <button
              onClick={() => setActiveTab('info')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'info'
                  ? 'border-b-2 border-green-500 text-green-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Info
            </button>
            <button
              onClick={() => setActiveTab('media')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'media'
                  ? 'border-b-2 border-green-500 text-green-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Media
            </button>
            <button
              onClick={() => setActiveTab('docs')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'docs'
                  ? 'border-b-2 border-green-500 text-green-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Documents
            </button>
            <button
              onClick={() => setActiveTab('links')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'links'
                  ? 'border-b-2 border-green-500 text-green-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Links
            </button>
          </div>
          
          {/* Content */}
          {activeTab === 'info' && (
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              <h2 className="text-xl font-bold mb-4">Contact Info</h2>
              
              <div className="space-y-4">
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <Phone className="h-5 w-5 text-gray-500 mr-4" />
                  <div>
                    <p className="font-medium">{user.phone}</p>
                    <p className="text-sm text-gray-500">Mobile</p>
                  </div>
                </div>
                
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <Mail className="h-5 w-5 text-gray-500 mr-4" />
                  <div>
                    <p className="font-medium">alex.johnson@example.com</p>
                    <p className="text-sm text-gray-500">Email</p>
                  </div>
                </div>
                
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <MapPin className="h-5 w-5 text-gray-500 mr-4" />
                  <div>
                    <p className="font-medium">{user.location}</p>
                    <p className="text-sm text-gray-500">Location</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="font-bold text-lg mb-3">About</h3>
                <p className="text-gray-700">{user.about}</p>
              </div>
              
              <div className="mt-6">
                <h3 className="font-bold text-lg mb-3">Settings</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border-b border-gray-200">
                    <span>Notifications</span>
                    <div className="relative inline-block w-10 mr-2 align-middle select-none">
                      <input type="checkbox" name="toggle" id="toggle1" className="sr-only" defaultChecked />
                      <label htmlFor="toggle1" className="block h-6 w-10 rounded-full bg-gray-300 cursor-pointer"></label>
                      <span className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform transform translate-x-4"></span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border-b border-gray-200">
                    <span>Media Visibility</span>
                    <div className="relative inline-block w-10 mr-2 align-middle select-none">
                      <input type="checkbox" name="toggle" id="toggle2" className="sr-only" defaultChecked />
                      <label htmlFor="toggle2" className="block h-6 w-10 rounded-full bg-gray-300 cursor-pointer"></label>
                      <span className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform transform translate-x-4"></span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3">
                    <span>Block Contact</span>
                    <button className="text-red-600 font-medium">Block</button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'media' && (
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              <h2 className="text-xl font-bold mb-4">Shared Media</h2>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div key={item} className="aspect-square">
                    <img 
                      src={`https://via.placeholder.com/150x150/3b82f6/ffffff?text=IMG${item}`} 
                      alt={`Media ${item}`} 
                      className="w-full h-full object-cover rounded"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {activeTab === 'docs' && (
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              <h2 className="text-xl font-bold mb-4">Shared Documents</h2>
              <p className="text-gray-600">No documents shared yet.</p>
            </div>
          )}
          
          {activeTab === 'links' && (
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              <h2 className="text-xl font-bold mb-4">Shared Links</h2>
              <p className="text-gray-600">No links shared yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PingloProfilePage;