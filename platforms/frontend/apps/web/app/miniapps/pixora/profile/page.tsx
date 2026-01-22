'use client';

import React, { useState } from 'react';
import { Heart, MessageCircle, Share, MoreHorizontal, UserPlus, Settings, Camera, Grid3X3, Bookmark, MapPin, Link, Calendar } from 'lucide-react';

// Mock data for user profile
const userProfile = {
  username: 'pixora_user',
  fullName: 'Alex Johnson',
  bio: 'Photographer & Traveler | Capturing moments around the world | #TravelPhotography #Nature',
  website: 'https://alexjohnson.photos',
  posts: 128,
  followers: 24500,
  following: 562,
  verified: true,
};

// Mock data for user posts
const mockPosts = [
  { id: '1', image: 'https://via.placeholder.com/300x300/3b82f6/ffffff?text=IMG1', likes: 1240, comments: 32 },
  { id: '2', image: 'https://via.placeholder.com/300x300/ef4444/ffffff?text=IMG2', likes: 890, comments: 24 },
  { id: '3', image: 'https://via.placeholder.com/300x300/10b981/ffffff?text=IMG3', likes: 2100, comments: 45 },
  { id: '4', image: 'https://via.placeholder.com/300x300/8b5cf6/ffffff?text=IMG4', likes: 1560, comments: 38 },
  { id: '5', image: 'https://via.placeholder.com/300x300/f97316/ffffff?text=IMG5', likes: 780, comments: 19 },
  { id: '6', image: 'https://via.placeholder.com/300x300/06b6d4/ffffff?text=IMG6', likes: 3200, comments: 67 },
  { id: '7', image: 'https://via.placeholder.com/300x300/ec4899/ffffff?text=IMG7', likes: 1890, comments: 52 },
  { id: '8', image: 'https://via.placeholder.com/300x300/14b8a6/ffffff?text=IMG8', likes: 950, comments: 28 },
  { id: '9', image: 'https://via.placeholder.com/300x300/f59e0b/ffffff?text=IMG9', likes: 2450, comments: 71 },
];

const PixoraProfilePage = () => {
  const [user] = useState(userProfile);
  const [posts] = useState(mockPosts);
  const [activeTab, setActiveTab] = useState('posts');
  const [isFollowing, setIsFollowing] = useState(false);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center p-6 border-b border-gray-300">
        <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-6">
          <div className="relative">
            <img 
              src="https://via.placeholder.com/150x150/6366f1/ffffff?text=AJ" 
              alt={user.fullName} 
              className="w-32 h-32 rounded-full"
            />
            <button className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-md">
              <Camera className="h-5 w-5 text-gray-700" />
            </button>
          </div>
        </div>
        
        <div className="flex-1 w-full">
          <div className="flex flex-col md:flex-row md:items-center mb-4">
            <h1 className="text-2xl font-light mr-6 mb-2 md:mb-0">{user.username}</h1>
            <div className="flex space-x-3">
              <button 
                onClick={() => setIsFollowing(!isFollowing)}
                aria-pressed={isFollowing}
                aria-label={isFollowing ? 'Unfollow user' : 'Follow user'}
                data-testid="pixora-follow-button"
                className={`px-6 py-1.5 rounded border font-medium ${
                  isFollowing 
                    ? 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
              <button aria-label="Message user" className="px-6 py-1.5 rounded border border-gray-300 font-medium hover:bg-gray-50">
                Message
              </button>
              <button aria-label="Profile settings" className="p-1.5 rounded border border-gray-300 hover:bg-gray-50">
                <Settings className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          {/* Stats */}
          <div className="flex space-x-8 mb-4">
            <div>
              <span className="font-semibold">{user.posts}</span> posts
            </div>
            <div>
              <span className="font-semibold">{user.followers.toLocaleString()}</span> followers
            </div>
            <div>
              <span className="font-semibold">{user.following}</span> following
            </div>
          </div>
          
          {/* User Info */}
          <div>
            <h2 className="font-semibold text-lg">{user.fullName} {user.verified && '✓'}</h2>
            <p className="text-gray-700 my-2">{user.bio}</p>
            <div className="flex items-center text-blue-600">
              <Link className="h-4 w-4 mr-1" />
              {user.website}
            </div>
          </div>
        </div>
      </div>
      
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-300">
        <button
          onClick={() => setActiveTab('posts')}
          className={`flex-1 flex items-center justify-center py-4 px-1 text-sm font-medium ${
            activeTab === 'posts'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Grid3X3 className="h-4 w-4 mr-1" />
          POSTS
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          className={`flex-1 flex items-center justify-center py-4 px-1 text-sm font-medium ${
            activeTab === 'saved'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Bookmark className="h-4 w-4 mr-1" />
          SAVED
        </button>
      </div>
      
      {/* Posts Grid */}
      {activeTab === 'posts' && (
        <div className="grid grid-cols-3 gap-1 md:gap-2 p-4">
          {posts.map(post => (
            <div key={post.id} className="group relative">
              <img 
                src={post.image} 
                alt={`Post ${post.id}`} 
                className="w-full aspect-square object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-4 text-white">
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
      
      {/* Saved Posts */}
      {activeTab === 'saved' && (
        <div className="grid grid-cols-3 gap-1 md:gap-2 p-4">
          {posts.slice(0, 6).map(post => (
            <div key={post.id} className="group relative">
              <img 
                src={post.image} 
                alt={`Saved post ${post.id}`} 
                className="w-full aspect-square object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PixoraProfilePage;