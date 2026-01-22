'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, X, ChevronLeft, ChevronRight, Download, Share2, Maximize2, Minimize2 } from 'lucide-react';

interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
  liked: boolean;
  saved: boolean;
}

const mockMedia: MediaItem[] = [
  {
    id: '1',
    type: 'image',
    url: 'https://via.placeholder.com/800x800',
    thumbnail: 'https://via.placeholder.com/400x400',
    caption: 'Beautiful sunset at the beach! #sunset #beach #vacation',
    likes: 245,
    comments: 32,
    shares: 5,
    timestamp: '2 hours ago',
    liked: false,
    saved: false,
  },
  {
    id: '2',
    type: 'video',
    url: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
    thumbnail: 'https://via.placeholder.com/400x400',
    caption: 'Cooking my favorite pasta recipe! #cooking #food #recipe',
    likes: 512,
    comments: 47,
    shares: 12,
    timestamp: '4 hours ago',
    liked: true,
    saved: true,
  },
  {
    id: '3',
    type: 'image',
    url: 'https://via.placeholder.com/800x600',
    thumbnail: 'https://via.placeholder.com/400x300',
    caption: 'Eiffel Tower at night. Paris is magical! #paris #eiffeltower #france',
    likes: 876,
    comments: 63,
    shares: 24,
    timestamp: '6 hours ago',
    liked: false,
    saved: false,
  },
];

export default function PixoraMediaViewerPage() {
  const [media] = useState<MediaItem[]>(mockMedia);
  const [activeTab, setActiveTab] = useState('home');
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfo, setShowInfo] = useState(true);

  const currentMedia = media[currentMediaIndex];

  const handleLike = () => {
    // In a real app, this would update the media's like status
  };

  const handleSave = () => {
    // In a real app, this would update the media's save status
  };

  const goToNextMedia = () => {
    setCurrentMediaIndex((prevIndex) => (prevIndex + 1) % media.length);
  };

  const goToPrevMedia = () => {
    setCurrentMediaIndex((prevIndex) => (prevIndex - 1 + media.length) % media.length);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const toggleInfo = () => {
    setShowInfo(!showInfo);
  };

  return (
    <div className={`min-h-screen bg-black text-white ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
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
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-900">
              <Download className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-900">
              <Share2 className="h-6 w-6" />
            </button>
            <button 
              className="p-2 rounded-full hover:bg-gray-900"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? <Minimize2 className="h-6 w-6" /> : <Maximize2 className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Media Viewer */}
      <div className="max-w-5xl mx-auto h-[calc(100vh-57px)] flex flex-col">
        {/* Media Content */}
        <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
          {currentMedia.type === 'image' ? (
            <img 
              src={currentMedia.url} 
              alt="Media" 
              className="w-full h-full object-contain max-h-[70vh]"
            />
          ) : (
            <video 
              src={currentMedia.url} 
              autoPlay 
              controls 
              className="w-full h-full object-contain max-h-[70vh]"
            />
          )}
          
          {/* Navigation Arrows */}
          <button 
            className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-black/50"
            onClick={goToPrevMedia}
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          
          <button 
            className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-black/50"
            onClick={goToNextMedia}
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        {/* Media Indicators */}
        <div className="flex justify-center py-3 space-x-2">
          {media.map((_, index) => (
            <button
              key={index}
              className={`w-2 h-2 rounded-full ${
                index === currentMediaIndex ? 'bg-white' : 'bg-gray-600'
              }`}
              onClick={() => setCurrentMediaIndex(index)}
            />
          ))}
        </div>

        {/* Media Info */}
        {showInfo && (
          <div className="bg-black p-4 border-t border-gray-800">
            {/* Media Actions */}
            <div className="flex justify-between items-center mb-3">
              <div className="flex space-x-4">
                <button 
                  onClick={handleLike}
                  className={currentMedia.liked ? 'text-red-500' : 'text-white'}
                >
                  {currentMedia.liked ? <Heart className="h-6 w-6 fill-current" /> : <Heart className="h-6 w-6" />}
                </button>
                <button className="text-white">
                  <MessageCircle className="h-6 w-6" />
                </button>
                <button className="text-white">
                  <Send className="h-6 w-6" />
                </button>
              </div>
              <button 
                onClick={handleSave}
                className={currentMedia.saved ? 'text-white' : 'text-white'}
              >
                {currentMedia.saved ? <Bookmark className="h-6 w-6 fill-current" /> : <Bookmark className="h-6 w-6" />}
              </button>
            </div>

            {/* Likes Count */}
            <p className="font-semibold text-sm mb-2">{currentMedia.likes} likes</p>

            {/* Caption */}
            <div className="mb-2">
              <span className="font-semibold text-sm mr-2">username</span>
              <span className="text-sm">{currentMedia.caption}</span>
            </div>

            {/* Comments */}
            {currentMedia.comments > 0 && (
              <button className="text-gray-400 text-sm mb-2">
                View all {currentMedia.comments} comments
              </button>
            )}

            {/* Timestamp */}
            <p className="text-gray-500 text-xs uppercase">{currentMedia.timestamp}</p>
          </div>
        )}

        {/* Toggle Info Button */}
        <div className="flex justify-center p-2">
          <button 
            onClick={toggleInfo}
            className="text-gray-400 text-sm flex items-center"
          >
            {showInfo ? 'Hide Info' : 'Show Info'}
            <ChevronRight className={`h-4 w-4 ml-1 transition-transform ${showInfo ? 'rotate-90' : ''}`} />
          </button>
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