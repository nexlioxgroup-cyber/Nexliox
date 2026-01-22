'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings } from 'lucide-react';

interface Post {
  id: string;
  username: string;
  avatar: string;
  location?: string;
  image: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
  liked: boolean;
  saved: boolean;
}

const mockPosts: Post[] = [
  {
    id: '1',
    username: 'johndoe',
    avatar: 'https://via.placeholder.com/40x40',
    location: 'New York, NY',
    image: 'https://via.placeholder.com/600x600',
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
    username: 'janedoe',
    avatar: 'https://via.placeholder.com/40x40',
    image: 'https://via.placeholder.com/600x800',
    caption: 'Just finished my morning hike. Nature is amazing! #hiking #nature #outdoors',
    likes: 512,
    comments: 47,
    shares: 12,
    timestamp: '4 hours ago',
    liked: true,
    saved: true,
  },
  {
    id: '3',
    username: 'alexphoto',
    avatar: 'https://via.placeholder.com/40x40',
    location: 'Paris, France',
    image: 'https://via.placeholder.com/600x600',
    caption: 'Eiffel Tower at night. Paris is magical! #paris #eiffeltower #france',
    likes: 876,
    comments: 63,
    shares: 24,
    timestamp: '6 hours ago',
    liked: false,
    saved: false,
  },
];

export default function PixoraFeedPostViewerPage() {
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  const [activeTab, setActiveTab] = useState('home');
  const [currentPostIndex, setCurrentPostIndex] = useState(0);

  const currentPost = posts[currentPostIndex];

  const handleLike = () => {
    setPosts(posts.map((post, index) => 
      index === currentPostIndex 
        ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 } 
        : post
    ));
  };

  const handleSave = () => {
    setPosts(posts.map((post, index) => 
      index === currentPostIndex 
        ? { ...post, saved: !post.saved } 
        : post
    ));
  };

  const goToNextPost = () => {
    setCurrentPostIndex((prevIndex) => (prevIndex + 1) % posts.length);
  };

  const goToPrevPost = () => {
    setCurrentPostIndex((prevIndex) => (prevIndex - 1 + posts.length) % posts.length);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="bg-black border-b border-gray-800 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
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

      {/* Post Viewer */}
      <div className="max-w-md mx-auto h-[calc(100vh-57px)] flex flex-col">
        {/* Post Image */}
        <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
          <img 
            src={currentPost.image} 
            alt="Post" 
            className="w-full h-full object-contain max-h-[70vh]"
          />
          
          {/* Navigation Arrows */}
          <button 
            className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-black/50"
            onClick={goToPrevPost}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <button 
            className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-black/50"
            onClick={goToNextPost}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Post Info */}
        <div className="bg-black p-4 border-t border-gray-800">
          {/* Post Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <img 
                src={currentPost.avatar} 
                alt={currentPost.username} 
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="font-semibold text-sm">{currentPost.username}</p>
                {currentPost.location && (
                  <p className="text-xs text-gray-400">{currentPost.location}</p>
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
                className={currentPost.liked ? 'text-red-500' : 'text-white'}
              >
                {currentPost.liked ? <Heart className="h-6 w-6 fill-current" /> : <Heart className="h-6 w-6" />}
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
              className={currentPost.saved ? 'text-white' : 'text-white'}
            >
              {currentPost.saved ? <Bookmark className="h-6 w-6 fill-current" /> : <Bookmark className="h-6 w-6" />}
            </button>
          </div>

          {/* Likes Count */}
          <p className="font-semibold text-sm mb-2">{currentPost.likes} likes</p>

          {/* Caption */}
          <div className="mb-2">
            <span className="font-semibold text-sm mr-2">{currentPost.username}</span>
            <span className="text-sm">{currentPost.caption}</span>
          </div>

          {/* Comments */}
          {currentPost.comments > 0 && (
            <button className="text-gray-400 text-sm mb-2">
              View all {currentPost.comments} comments
            </button>
          )}

          {/* Timestamp */}
          <p className="text-gray-500 text-xs uppercase">{currentPost.timestamp}</p>

          {/* Progress Bar */}
          <div className="mt-4 flex space-x-1">
            {posts.map((_, index) => (
              <div 
                key={index}
                className={`flex-1 h-1 rounded-full ${
                  index === currentPostIndex ? 'bg-white' : 'bg-gray-700'
                }`}
              />
            ))}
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