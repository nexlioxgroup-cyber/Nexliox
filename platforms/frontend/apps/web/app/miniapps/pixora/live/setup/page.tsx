'use client';

import { useState } from 'react';
import { Camera, Video, MapPin, Hash, Users, Settings, Plus, Search, User, Home, Compass, Instagram, X, Check, Mic, Volume2, VolumeX, RotateCw } from 'lucide-react';

export default function PixoraLiveSetupPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [hashtag, setHashtag] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [enableComments, setEnableComments] = useState(true);
  const [enableDms, setEnableDms] = useState(true);
  const [enableLiveReplay, setEnableLiveReplay] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const handleStartLive = () => {
    console.log('Starting live stream with settings:', {
      title,
      location,
      hashtag,
      isPrivate,
      enableComments,
      enableDms,
      enableLiveReplay
    });
    // In a real app, this would start the live stream
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="bg-black border-b border-gray-800 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button className="p-2 rounded-full hover:bg-gray-900">
            <X className="h-6 w-6" />
          </button>
          
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <button 
            className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold"
            onClick={handleStartLive}
          >
            Go Live
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto flex flex-col h-[calc(100vh-57px)]">
        {/* Live Preview */}
        <div className="flex-1 flex items-center justify-center p-4 relative">
          <div className="bg-gray-900 w-full h-full flex items-center justify-center relative">
            <div className="bg-gray-800 w-full h-full flex items-center justify-center">
              <div className="text-center">
                <Video className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500">Camera Preview</p>
              </div>
            </div>
            
            {/* Live Indicator */}
            <div className="absolute top-4 left-4 flex items-center bg-black/70 px-3 py-1.5 rounded-full">
              <div className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></div>
              <span className="text-sm font-semibold">LIVE</span>
            </div>
            
            {/* Mute Button */}
            <button 
              className="absolute bottom-4 right-4 p-2 rounded-full bg-black/50"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
            </button>
            
            {/* Flip Camera Button */}
            <button 
              className="absolute bottom-4 left-4 p-2 rounded-full bg-black/50"
              onClick={() => {}}
            >
              <RotateCw className="h-6 w-6" />
            </button>
          </div>
          
          {/* Preview Toggle */}
          <button 
            className="absolute bottom-4 right-4 bg-black/50 rounded-full p-2"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>
        </div>

        {/* Setup Options */}
        <div className="bg-gray-900 border-t border-gray-800 p-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Add a title for your live stream"
                className="w-full bg-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Add Location</label>
              <div className="flex items-center bg-gray-800 rounded-lg px-4 py-2">
                <MapPin className="h-5 w-5 text-gray-400 mr-2" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Search for location"
                  className="flex-1 bg-transparent text-white focus:outline-none"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Add Hashtag</label>
              <div className="flex items-center bg-gray-800 rounded-lg px-4 py-2">
                <Hash className="h-5 w-5 text-gray-400 mr-2" />
                <input
                  type="text"
                  value={hashtag}
                  onChange={(e) => setHashtag(e.target.value)}
                  placeholder="Add hashtags"
                  className="flex-1 bg-transparent text-white focus:outline-none"
                />
              </div>
            </div>
            
            <div className="pt-2">
              <h3 className="font-semibold mb-3">Privacy Settings</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium">Private Live</div>
                    <div className="text-sm text-gray-400">Only people you select can view</div>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${isPrivate ? 'bg-blue-500' : 'bg-gray-700'}`}
                    onClick={() => setIsPrivate(!isPrivate)}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${isPrivate ? 'translate-x-6' : ''}`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium">Receive Comments</div>
                    <div className="text-sm text-gray-400">Allow viewers to comment</div>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${enableComments ? 'bg-blue-500' : 'bg-gray-700'}`}
                    onClick={() => setEnableComments(!enableComments)}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${enableComments ? 'translate-x-6' : ''}`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium">Receive DMs</div>
                    <div className="text-sm text-gray-400">Allow viewers to send DMs</div>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${enableDms ? 'bg-blue-500' : 'bg-gray-700'}`}
                    onClick={() => setEnableDms(!enableDms)}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${enableDms ? 'translate-x-6' : ''}`}></div>
                  </button>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium">Save Live Replay</div>
                    <div className="text-sm text-gray-400">Save to your story archive</div>
                  </div>
                  <button 
                    className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${enableLiveReplay ? 'bg-blue-500' : 'bg-gray-700'}`}
                    onClick={() => setEnableLiveReplay(!enableLiveReplay)}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${enableLiveReplay ? 'translate-x-6' : ''}`}></div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800">
        <div className="max-w-md mx-auto flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}