'use client';

import { useState } from 'react';
import { Camera, Video, MessageCircle, Send, Plus, Search, User, Home, Compass, Instagram, Settings, Image, GalleryVertical, MapPin, Smile, Tag, X } from 'lucide-react';

interface CreateOption {
  id: string;
  title: string;
  description: string;
  icon: JSX.Element;
  color: string;
}

const createOptions: CreateOption[] = [
  {
    id: 'post',
    title: 'Create Post',
    description: 'Share photos and videos to your feed',
    icon: <Image className="h-8 w-8" />,
    color: 'bg-gradient-to-br from-purple-500 to-pink-500'
  },
  {
    id: 'reel',
    title: 'Create Reel',
    description: 'Share short videos to your feed',
    icon: <Video className="h-8 w-8" />,
    color: 'bg-gradient-to-br from-blue-500 to-purple-500'
  },
  {
    id: 'story',
    title: 'Create Story',
    description: 'Share photos and videos that disappear',
    icon: <Camera className="h-8 w-8" />,
    color: 'bg-gradient-to-br from-yellow-500 to-red-500'
  },
  {
    id: 'live',
    title: 'Go Live',
    description: 'Start a live video broadcast',
    icon: <Video className="h-8 w-8" />,
    color: 'bg-gradient-to-br from-red-500 to-orange-500'
  },
  {
    id: 'guide',
    title: 'Create Guide',
    description: 'Share your knowledge in a guide',
    icon: <GalleryVertical className="h-8 w-8" />,
    color: 'bg-gradient-to-br from-green-500 to-teal-500'
  },
  {
    id: 'go-live',
    title: 'Go Live',
    description: 'Start a live video broadcast',
    icon: <Video className="h-8 w-8" />,
    color: 'bg-gradient-to-br from-red-500 to-orange-500'
  },
];

export default function PixoraCreateMenuPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [showCreateMenu, setShowCreateMenu] = useState(true);

  const handleOptionClick = (id: string) => {
    console.log(`Selected option: ${id}`);
    // In a real app, this would navigate to the appropriate creation page
    setShowCreateMenu(false);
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
              <Settings className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Main Content */}
        <div className="p-6">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">Welcome to Pixora</h1>
            <p className="text-gray-600 mb-8">Create and share amazing content with your followers</p>
            
            <button 
              onClick={() => setShowCreateMenu(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full p-4 shadow-lg"
            >
              <Plus className="h-8 w-8" />
            </button>
          </div>
        </div>
      </div>

      {/* Create Menu Overlay */}
      {showCreateMenu && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Create New</h2>
                <button 
                  onClick={() => setShowCreateMenu(false)}
                  className="p-2 rounded-full hover:bg-gray-100"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                {createOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleOptionClick(option.id)}
                    className={`${option.color} rounded-xl p-4 text-white flex flex-col items-center justify-center h-32 transition-transform hover:scale-105`}
                  >
                    <div className="mb-2">{option.icon}</div>
                    <h3 className="font-semibold">{option.title}</h3>
                  </button>
                ))}
              </div>
              
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="font-semibold mb-3">More Options</h3>
                <div className="space-y-3">
                  <button className="w-full flex items-center p-3 hover:bg-gray-100 rounded-lg">
                    <Tag className="h-5 w-5 mr-3 text-gray-500" />
                    <span>Create Promotion</span>
                  </button>
                  <button className="w-full flex items-center p-3 hover:bg-gray-100 rounded-lg">
                    <MapPin className="h-5 w-5 mr-3 text-gray-500" />
                    <span>Add Location</span>
                  </button>
                  <button className="w-full flex items-center p-3 hover:bg-gray-100 rounded-lg">
                    <Smile className="h-5 w-5 mr-3 text-gray-500" />
                    <span>Add Mood</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="max-w-md mx-auto flex justify-around items-center py-2">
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
            onClick={() => {
              setActiveTab('create');
              setShowCreateMenu(true);
            }}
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