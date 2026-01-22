'use client';

import { useState } from 'react';
import { Send, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, Check, X, MessageCircle } from 'lucide-react';

interface MessageRequest {
  id: string;
  username: string;
  avatar: string;
  preview: string;
  timestamp: string;
  type: 'message' | 'image' | 'video';
}

const mockMessageRequests: MessageRequest[] = [
  { id: '1', username: 'newuser123', avatar: 'https://via.placeholder.com/40x40', preview: 'Hey! I saw your post and wanted to connect...', timestamp: '2h', type: 'message' },
  { id: '2', username: 'traveler_jane', avatar: 'https://via.placeholder.com/40x40', preview: 'https://via.placeholder.com/300x300', timestamp: '5h', type: 'image' },
  { id: '3', username: 'foodie_mike', avatar: 'https://via.placeholder.com/40x40', preview: 'Love your photography! Can we collaborate?', timestamp: '1d', type: 'message' },
  { id: '4', username: 'design_guru', avatar: 'https://via.placeholder.com/40x40', preview: 'https://via.placeholder.com/300x300', timestamp: '2d', type: 'image' },
  { id: '5', username: 'art_lover', avatar: 'https://via.placeholder.com/40x40', preview: 'Your work is amazing! Would love to feature you...', timestamp: '3d', type: 'message' },
];

export default function PixoraMessageRequestsPage() {
  const [requests, setRequests] = useState<MessageRequest[]>(mockMessageRequests);
  const [activeTab, setActiveTab] = useState('home');

  const handleAccept = (id: string) => {
    setRequests(requests.filter(request => request.id !== id));
    console.log(`Accepted request from ${id}`);
  };

  const handleDecline = (id: string) => {
    setRequests(requests.filter(request => request.id !== id));
    console.log(`Declined request from ${id}`);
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
              <Search className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Plus className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Page Header */}
        <div className="bg-white border-b border-gray-200 p-4">
          <h1 className="text-xl font-semibold">Message Requests</h1>
          <p className="text-gray-500 text-sm">Messages from people you don't follow</p>
        </div>

        {/* Requests List */}
        <div className="bg-white">
          {requests.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-4" />
              <h3 className="text-lg font-medium">No message requests</h3>
              <p className="text-gray-500 mt-1">Message requests from non-followers will appear here</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {requests.map((request) => (
                <div key={request.id} className="p-4 flex items-start">
                  <img 
                    src={request.avatar} 
                    alt={request.username} 
                    className="w-12 h-12 rounded-full object-cover mr-4"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="font-semibold">{request.username}</h2>
                        <div className="mt-2">
                          {request.type === 'image' ? (
                            <img 
                              src={request.preview} 
                              alt="Shared content" 
                              className="w-32 h-32 object-cover rounded"
                            />
                          ) : (
                            <p className="text-gray-700 truncate max-w-xs">{request.preview}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-gray-500">{request.timestamp}</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <button 
                      className="p-2 rounded-full bg-green-100 text-green-600 hover:bg-green-200"
                      onClick={() => handleAccept(request.id)}
                    >
                      <Check className="h-5 w-5" />
                    </button>
                    <button 
                      className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200"
                      onClick={() => handleDecline(request.id)}
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Information Section */}
        <div className="bg-white mt-4 p-4 border-t border-gray-200">
          <h3 className="font-semibold mb-2">About Message Requests</h3>
          <p className="text-sm text-gray-600">
            You'll receive message requests from people who don't follow you. 
            You can choose to accept or decline these requests.
          </p>
          <ul className="mt-2 text-sm text-gray-600 list-disc pl-5 space-y-1">
            <li>Accepting a request will allow the sender to message you directly</li>
            <li>Declining a request will prevent the sender from messaging you</li>
            <li>You can change these settings in your privacy options</li>
          </ul>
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