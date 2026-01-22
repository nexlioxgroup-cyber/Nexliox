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

export default function PixoraHomePage() {
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  const [activeTab, setActiveTab] = useState('home');

  const handleLike = (id: string) => {
    setPosts(posts.map(post => 
      post.id === id 
        ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 } 
        : post
    ));
  };

  const handleSave = (id: string) => {
    setPosts(posts.map(post => 
      post.id === id 
        ? { ...post, saved: !post.saved } 
        : post
    ));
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
          
          <div className="hidden md:flex items-center bg-gray-100 rounded-lg px-4 py-2 w-96">
            <Search className="h-5 w-5 text-gray-500 mr-2" />
            <input 
              type="text" 
              placeholder="Search" 
              className="bg-transparent w-full outline-none"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Plus className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Heart className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <User className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto flex">
        {/* Main Content */}
        <main className="flex-1 border-x border-gray-200 min-h-screen">
          {/* Stories */}
          <div className="bg-white border-b border-gray-200 p-4">
            <div className="flex space-x-4 overflow-x-auto pb-2">
              <div className="flex flex-col items-center space-y-1 flex-shrink-0">
                <div className="bg-gradient-to-tr from-yellow-400 to-pink-600 p-0.5 rounded-full">
                  <div className="bg-white p-0.5 rounded-full">
                    <div className="bg-gray-200 border-2 border-white rounded-full w-16 h-16" />
                  </div>
                </div>
                <span className="text-xs">Your Story</span>
              </div>
              
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="flex flex-col items-center space-y-1 flex-shrink-0">
                  <div className="bg-gradient-to-tr from-yellow-400 to-pink-600 p-0.5 rounded-full">
                    <div className="bg-white p-0.5 rounded-full">
                      <div className="bg-gray-200 border-2 border-white rounded-full w-16 h-16" />
                    </div>
                  </div>
                  <span className="text-xs">User {item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Posts Feed */}
          <div className="divide-y divide-gray-200">
            {posts.map((post) => (
              <div key={post.id} className="bg-white">
                {/* Post Header */}
                <div className="flex items-center justify-between p-3">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={post.avatar} 
                      alt={post.username} 
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-sm">{post.username}</p>
                      {post.location && (
                        <p className="text-xs text-gray-500">{post.location}</p>
                      )}
                    </div>
                  </div>
                  <button>
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </div>

                {/* Post Image */}
                <div className="relative">
                  <img 
                    src={post.image} 
                    alt="Post" 
                    className="w-full object-cover aspect-square"
                  />
                </div>

                {/* Post Actions */}
                <div className="p-3">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex space-x-4">
                      <button 
                        onClick={() => handleLike(post.id)}
                        className={post.liked ? 'text-red-500' : 'text-gray-700'}
                      >
                        {post.liked ? <Heart className="h-6 w-6 fill-current" /> : <Heart className="h-6 w-6" />}
                      </button>
                      <button className="text-gray-700">
                        <MessageCircle className="h-6 w-6" />
                      </button>
                      <button className="text-gray-700">
                        <Send className="h-6 w-6" />
                      </button>
                    </div>
                    <button 
                      onClick={() => handleSave(post.id)}
                      className={post.saved ? 'text-black' : 'text-gray-700'}
                    >
                      {post.saved ? <Bookmark className="h-6 w-6 fill-current" /> : <Bookmark className="h-6 w-6" />}
                    </button>
                  </div>

                  {/* Likes Count */}
                  <p className="font-semibold text-sm">{post.likes} likes</p>

                  {/* Caption */}
                  <div className="mt-1">
                    <span className="font-semibold text-sm mr-2">{post.username}</span>
                    <span className="text-sm">{post.caption}</span>
                  </div>

                  {/* Comments */}
                  {post.comments > 0 && (
                    <button className="text-gray-500 text-sm mt-1">
                      View all {post.comments} comments
                    </button>
                  )}

                  {/* Timestamp */}
                  <p className="text-gray-500 text-xs uppercase mt-2">{post.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </main>

        {/* Right Sidebar */}
        <aside className="hidden lg:block w-80 p-6">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Suggested for you</h2>
              <button className="text-black font-semibold text-sm">See All</button>
            </div>
            
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-gray-200 rounded-full w-10 h-10" />
                    <div>
                      <p className="text-sm font-semibold">username{item}</p>
                      <p className="text-xs text-gray-500">New to Pixora</p>
                    </div>
                  </div>
                  <button className="text-blue-400 font-semibold text-sm">Follow</button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 text-xs text-gray-500">
            <div className="flex flex-wrap gap-2">
              <span>About</span>
              <span>Help</span>
              <span>Press</span>
              <span>API</span>
              <span>Jobs</span>
              <span>Privacy</span>
              <span>Terms</span>
              <span>Locations</span>
              <span>Language</span>
              <span>Meta Verified</span>
            </div>
            <p className="mt-4">© 2023 PIXORA</p>
          </div>
        </aside>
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