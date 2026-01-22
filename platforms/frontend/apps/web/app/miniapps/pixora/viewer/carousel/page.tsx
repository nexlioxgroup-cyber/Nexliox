'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
}

interface Post {
  id: string;
  username: string;
  avatar: string;
  location?: string;
  media: MediaItem[];
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
  liked: boolean;
  saved: boolean;
}

const mockPost: Post = {
  id: '1',
  username: 'johndoe',
  avatar: 'https://via.placeholder.com/40x40',
  location: 'New York, NY',
  media: [
    { id: '1', type: 'image', url: 'https://via.placeholder.com/800x800' },
    { id: '2', type: 'image', url: 'https://via.placeholder.com/800x800' },
    { id: '3', type: 'image', url: 'https://via.placeholder.com/800x800' },
  ],
  caption: 'Beautiful sunset at the beach! #sunset #beach #vacation',
  likes: 245,
  comments: 32,
  shares: 5,
  timestamp: '2 hours ago',
  liked: false,
  saved: false,
};

export default function PixoraCarouselViewerPage() {
  const [post] = useState<Post>(mockPost);
  const [activeTab, setActiveTab] = useState('home');
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [showCaption, setShowCaption] = useState(true);

  const handleLike = () => {
    // In a real app, this would update the post's like status
  };

  const handleSave = () => {
    // In a real app, this would update the post's save status
  };

  const goToNextMedia = () => {
    setCurrentMediaIndex((prevIndex) => (prevIndex + 1) % post.media.length);
  };

  const goToPrevMedia = () => {
    setCurrentMediaIndex((prevIndex) => (prevIndex - 1 + post.media.length) % post.media.length);
  };

  const goToMedia = (index: number) => {
    setCurrentMediaIndex(index);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="bg-black border-b border-gray-800 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <button className="p-2 rounded-full hover:bg-gray-900">
            <X className="h-6 w-6" />
          </button>
          
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-900">
              <Plus className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-900">
              <Search className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Media Viewer */}
      <div className="max-w-md mx-auto h-[calc(100vh-57px)] flex flex-col">
        {/* Media Carousel */}
        <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
          {post.media.map((media, index) => (
            <div 
              key={media.id}
              className={`absolute inset-0 transition-opacity duration-300 ${
                index === currentMediaIndex ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {media.type === 'image' ? (
                <img 
                  src={media.url} 
                  alt={`Media ${index + 1}`} 
                  className="w-full h-full object-contain max-h-[70vh]"
                />
              ) : (
                <video 
                  src={media.url} 
                  autoPlay 
                  loop 
                  className="w-full h-full object-contain max-h-[70vh]"
                />
              )}
            </div>
          ))}
          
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
          {post.media.map((_, index) => (
            <button
              key={index}
              className={`w-2 h-2 rounded-full ${
                index === currentMediaIndex ? 'bg-white' : 'bg-gray-600'
              }`}
              onClick={() => goToMedia(index)}
            />
          ))}
        </div>

        {/* Post Info */}
        <div className="bg-black p-4 border-t border-gray-800">
          {/* Post Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <img 
                src={post.avatar} 
                alt={post.username} 
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="font-semibold text-sm">{post.username}</p>
                {post.location && (
                  <p className="text-xs text-gray-400">{post.location}</p>
                )}
              </div>
            </div>
            <button>
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          {/* Post Actions */}
          <div className="flex justify-between items-center mb-3">
            <div className="flex space-x-4">
              <button 
                onClick={handleLike}
                className={post.liked ? 'text-red-500' : 'text-white'}
              >
                {post.liked ? <Heart className="h-6 w-6 fill-current" /> : <Heart className="h-6 w-6" />}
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
              className={post.saved ? 'text-white' : 'text-white'}
            >
              {post.saved ? <Bookmark className="h-6 w-6 fill-current" /> : <Bookmark className="h-6 w-6" />}
            </button>
          </div>

          {/* Likes Count */}
          <p className="font-semibold text-sm mb-2">{post.likes} likes</p>

          {/* Caption */}
          <div className={`mb-2 ${showCaption ? '' : 'h-5 overflow-hidden'}`}>
            <span className="font-semibold text-sm mr-2">{post.username}</span>
            <span className="text-sm">{post.caption}</span>
          </div>
          
          {showCaption && post.comments > 0 && (
            <button className="text-gray-400 text-sm mb-2">
              View all {post.comments} comments
            </button>
          )}

          {/* Timestamp */}
          <p className="text-gray-500 text-xs uppercase">{post.timestamp}</p>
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