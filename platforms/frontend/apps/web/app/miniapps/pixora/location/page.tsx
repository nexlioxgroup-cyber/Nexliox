'use client';

import { useState } from 'react';
import { MapPin, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, Camera, Image as ImageIcon, Play, Users, Calendar } from 'lucide-react';

interface Post {
  id: string;
  type: 'image' | 'video';
  thumbnail: string;
  likes: number;
  comments: number;
  timestamp: string;
}

interface RelatedLocation {
  id: string;
  name: string;
  postCount: number;
  distance: string;
}

const mockPosts: Post[] = [
  { id: '1', type: 'image', thumbnail: 'https://via.placeholder.com/300x300', likes: 1240, comments: 45, timestamp: '2 days ago' },
  { id: '2', type: 'video', thumbnail: 'https://via.placeholder.com/300x300', likes: 2890, comments: 120, timestamp: '3 days ago' },
  { id: '3', type: 'image', thumbnail: 'https://via.placeholder.com/300x300', likes: 560, comments: 23, timestamp: '1 week ago' },
  { id: '4', type: 'image', thumbnail: 'https://via.placeholder.com/300x300', likes: 3200, comments: 89, timestamp: '1 week ago' },
  { id: '5', type: 'video', thumbnail: 'https://via.placeholder.com/300x300', likes: 1890, comments: 67, timestamp: '2 weeks ago' },
  { id: '6', type: 'image', thumbnail: 'https://via.placeholder.com/300x300', likes: 980, comments: 34, timestamp: '2 weeks ago' },
];

const relatedLocations: RelatedLocation[] = [
  { id: '1', name: 'Central Park', postCount: 1245000, distance: '0.2 mi' },
  { id: '2', name: 'Times Square', postCount: 2341000, distance: '0.8 mi' },
  { id: '3', name: 'Brooklyn Bridge', postCount: 1876000, distance: '1.2 mi' },
  { id: '4', name: 'Statue of Liberty', postCount: 3452000, distance: '2.5 mi' },
  { id: '5', name: 'Empire State Building', postCount: 987000, distance: '0.5 mi' },
  { id: '6', name: 'Metropolitan Museum of Art', postCount: 765000, distance: '0.3 mi' },
];

export default function PixoraLocationPage() {
  const [posts] = useState<Post[]>(mockPosts);
  const [activeTab, setActiveTab] = useState('home');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [followed, setFollowed] = useState(false);

  const handleFollow = () => {
    setFollowed(!followed);
  };

  const handleLike = (postId: string) => {
    console.log(`Liking post: ${postId}`);
    // In a real app, this would update the post's like count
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
        {/* Location Header */}
        <div className="bg-white border-b border-gray-200 p-6">
          <div className="flex items-center">
            <div className="bg-gray-200 rounded-xl w-20 h-20 flex items-center justify-center mr-6">
              <MapPin className="h-10 w-10 text-gray-600" />
            </div>
            
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <h1 className="text-2xl font-semibold mr-3">New York, NY</h1>
                <button 
                  onClick={handleFollow}
                  className={`px-6 py-1.5 rounded-lg font-semibold ${
                    followed 
                      ? 'bg-gray-100 text-black border border-gray-300' 
                      : 'bg-blue-500 text-white'
                  }`}
                >
                  {followed ? 'Following' : 'Follow'}
                </button>
              </div>
              
              <div className="flex space-x-8 mb-3">
                <div>
                  <span className="font-semibold">2,341,000</span>
                  <span className="text-gray-500 ml-1">posts</span>
                </div>
                <div>
                  <span className="font-semibold">24,500</span>
                  <span className="text-gray-500 ml-1">followers</span>
                </div>
              </div>
              
              <p className="text-gray-700">Explore the city that never sleeps through the eyes of fellow photographers</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex">
            <button
              className={`flex-1 py-4 flex items-center justify-center font-semibold ${
                viewMode === 'grid' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setViewMode('grid')}
            >
              <ImageIcon className="h-5 w-5 mr-2" />
              Posts
            </button>
            <button
              className={`flex-1 py-4 flex items-center justify-center font-semibold ${
                viewMode === 'list' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setViewMode('list')}
            >
              <Users className="h-5 w-5 mr-2" />
              People
            </button>
          </div>
        </div>

        {/* Content Area */}
        {viewMode === 'grid' ? (
          <div>
            {/* Posts Grid */}
            <div className="grid grid-cols-3 gap-1">
              {posts.map((post) => (
                <div key={post.id} className="relative aspect-square group">
                  <img 
                    src={post.thumbnail} 
                    alt={`Post ${post.id}`} 
                    className="w-full h-full object-cover"
                  />
                  
                  {post.type === 'video' && (
                    <div className="absolute top-1 right-1 bg-black bg-opacity-50 rounded-full p-1">
                      <Play className="h-3 w-3 text-white" />
                    </div>
                  )}
                  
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
          </div>
        ) : (
          <div className="bg-white">
            <div className="p-4">
              <h2 className="font-semibold mb-4">Top Creators</h2>
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-gray-200 rounded-full w-12 h-12 mr-3"></div>
                      <div>
                        <p className="font-semibold">user{index + 1}</p>
                        <p className="text-sm text-gray-500">{1200 + index * 300} posts</p>
                      </div>
                    </div>
                    <button className="px-4 py-1.5 rounded-lg font-semibold bg-blue-500 text-white text-sm">
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Related Locations */}
        <div className="bg-white mt-4">
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold">Nearby locations</h2>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {relatedLocations.map((location) => (
                <div key={location.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 text-gray-500 mr-3" />
                    <div>
                      <p className="font-semibold">{location.name}</p>
                      <p className="text-sm text-gray-500">{location.postCount.toLocaleString()} posts • {location.distance}</p>
                    </div>
                  </div>
                  <button className="text-blue-500 font-semibold text-sm">Follow</button>
                </div>
              ))}
            </div>
          </div>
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