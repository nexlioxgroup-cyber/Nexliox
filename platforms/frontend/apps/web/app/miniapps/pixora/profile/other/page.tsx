'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, Camera, Grid3X3, Play, Tag, MapPin } from 'lucide-react';

interface Post {
  id: string;
  image: string;
  likes: number;
  comments: number;
}

interface Tab {
  id: string;
  label: string;
  icon: JSX.Element;
}

const mockUser = {
  username: 'johndoe',
  fullName: 'John Doe',
  bio: 'Photographer & Traveler 📸 | Exploring the world one photo at a time 🌍 | Coffee lover ☕',
  website: 'https://johndoe.com',
  posts: 128,
  followers: 24500,
  following: 562,
  verified: true,
  private: false,
  avatar: 'https://via.placeholder.com/150x150',
};

const mockPosts: Post[] = [
  { id: '1', image: 'https://via.placeholder.com/300x300', likes: 1200, comments: 45 },
  { id: '2', image: 'https://via.placeholder.com/300x300', likes: 2400, comments: 87 },
  { id: '3', image: 'https://via.placeholder.com/300x300', likes: 3100, comments: 120 },
  { id: '4', image: 'https://via.placeholder.com/300x300', likes: 1800, comments: 63 },
  { id: '5', image: 'https://via.placeholder.com/300x300', likes: 4200, comments: 210 },
  { id: '6', image: 'https://via.placeholder.com/300x300', likes: 950, comments: 32 },
];

const tabs: Tab[] = [
  { id: 'posts', label: 'Posts', icon: <Grid3X3 className="h-5 w-5" /> },
  { id: 'reels', label: 'Reels', icon: <Play className="h-5 w-5" /> },
  { id: 'tagged', label: 'Tagged', icon: <Tag className="h-5 w-5" /> },
];

export default function PixoraOtherUserProfilePage() {
  const [user] = useState(mockUser);
  const [posts] = useState<Post[]>(mockPosts);
  const [activeTab, setActiveTab] = useState('posts');
  const [followed, setFollowed] = useState(false);

  const handleFollow = () => {
    setFollowed(!followed);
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
              <Plus className="h-6 w-6" />
            </button>
            <button className="p-2 rounded-full hover:bg-gray-100">
              <Search className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="p-6">
            <div className="flex flex-col md:flex-row items-center md:items-start">
              <div className="mr-0 md:mr-8 mb-4 md:mb-0">
                <img 
                  src={user.avatar} 
                  alt={user.username} 
                  className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-2 border-white shadow"
                />
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-center mb-4">
                  <h1 className="text-2xl font-light mr-6 mb-2 md:mb-0">{user.username}</h1>
                  <div className="flex space-x-2">
                    <button 
                      onClick={handleFollow}
                      className={`px-6 py-1.5 rounded-lg font-semibold border ${
                        followed 
                          ? 'bg-gray-100 border-gray-300 text-black' 
                          : 'bg-blue-500 border-blue-500 text-white'
                      }`}
                    >
                      {followed ? 'Following' : 'Follow'}
                    </button>
                    <button className="p-1.5 rounded-lg font-semibold border border-gray-300">
                      <MessageCircle className="h-5 w-5" />
                    </button>
                    <button className="p-1.5 rounded-lg font-semibold border border-gray-300">
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                
                <div className="flex justify-center md:justify-start space-x-8 mb-4">
                  <div>
                    <span className="font-semibold">{user.posts}</span>
                    <span className="text-gray-500 ml-1">posts</span>
                  </div>
                  <div>
                    <span className="font-semibold">{user.followers.toLocaleString()}</span>
                    <span className="text-gray-500 ml-1">followers</span>
                  </div>
                  <div>
                    <span className="font-semibold">{user.following}</span>
                    <span className="text-gray-500 ml-1">following</span>
                  </div>
                </div>
                
                <div className="mb-2">
                  <h2 className="font-semibold text-lg">{user.fullName} {user.verified && '✓'}</h2>
                </div>
                <p className="text-gray-700 mb-2">{user.bio}</p>
                <a href={user.website} className="text-blue-500">{user.website}</a>
              </div>
            </div>
          </div>
          
          {/* Profile Tabs */}
          <div className="flex border-t border-gray-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`flex-1 flex items-center justify-center py-3 px-2 border-t ${
                  activeTab === tab.id
                    ? 'border-black text-black'
                    : 'border-transparent text-gray-500'
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="mr-2">{tab.icon}</span>
                <span className="font-semibold">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Profile Content */}
        <div>
          {activeTab === 'posts' && (
            <div className="grid grid-cols-3 gap-1">
              {posts.map((post) => (
                <div key={post.id} className="relative group">
                  <img 
                    src={post.image} 
                    alt={`Post ${post.id}`} 
                    className="w-full aspect-square object-cover"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex space-x-4 text-white">
                      <div className="flex items-center">
                        <Heart className="h-5 w-5 mr-1" />
                        <span>{post.likes}</span>
                      </div>
                      <div className="flex items-center">
                        <MessageCircle className="h-5 w-5 mr-1" />
                        <span>{post.comments}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {activeTab === 'reels' && (
            <div className="grid grid-cols-3 gap-1">
              {posts.map((post) => (
                <div key={post.id} className="relative group">
                  <div className="relative">
                    <img 
                      src={post.image} 
                      alt={`Reel ${post.id}`} 
                      className="w-full aspect-square object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play className="h-10 w-10 text-white opacity-80" />
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex space-x-4 text-white">
                      <div className="flex items-center">
                        <Heart className="h-5 w-5 mr-1" />
                        <span>{post.likes}</span>
                      </div>
                      <div className="flex items-center">
                        <MessageCircle className="h-5 w-5 mr-1" />
                        <span>{post.comments}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {activeTab === 'tagged' && (
            <div className="grid grid-cols-3 gap-1">
              {posts.map((post) => (
                <div key={post.id} className="relative group">
                  <div className="relative">
                    <img 
                      src={post.image} 
                      alt={`Tagged post ${post.id}`} 
                      className="w-full aspect-square object-cover"
                    />
                    <div className="absolute top-2 left-2">
                      <div className="bg-gray-800 bg-opacity-50 rounded-full p-1">
                        <Tag className="h-4 w-4 text-white" />
                      </div>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex space-x-4 text-white">
                      <div className="flex items-center">
                        <Heart className="h-5 w-5 mr-1" />
                        <span>{post.likes}</span>
                      </div>
                      <div className="flex items-center">
                        <MessageCircle className="h-5 w-5 mr-1" />
                        <span>{post.comments}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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