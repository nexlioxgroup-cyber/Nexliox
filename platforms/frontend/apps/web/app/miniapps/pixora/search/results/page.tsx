'use client';

import { useState } from 'react';
import { Search, User, Hash, Play, Users, Plus, Home, Compass, Instagram, Settings, Heart, MessageCircle, Send, Bookmark, MoreHorizontal, X } from 'lucide-react';

interface SearchResult {
  id: string;
  type: 'user' | 'hashtag' | 'post';
  username?: string;
  name?: string;
  avatar?: string;
  thumbnail?: string;
  followerCount?: number;
  postCount?: number;
  description?: string;
  likes?: number;
  comments?: number;
}

const mockSearchResults: SearchResult[] = [
  // Users
  { id: '1', type: 'user', username: 'johndoe', avatar: 'https://via.placeholder.com/50x50', followerCount: 12400 },
  { id: '2', type: 'user', username: 'janedoe', avatar: 'https://via.placeholder.com/50x50', followerCount: 8900 },
  { id: '3', type: 'user', username: 'alexphoto', avatar: 'https://via.placeholder.com/50x50', followerCount: 24500 },
  
  // Hashtags
  { id: '4', type: 'hashtag', name: 'travel', postCount: 4523000 },
  { id: '5', type: 'hashtag', name: 'food', postCount: 2341000 },
  { id: '6', type: 'hashtag', name: 'photography', postCount: 1876000 },
  
  // Posts
  { id: '7', type: 'post', thumbnail: 'https://via.placeholder.com/300x300', likes: 1240, comments: 45 },
  { id: '8', type: 'post', thumbnail: 'https://via.placeholder.com/300x300', likes: 2890, comments: 120 },
  { id: '9', type: 'post', thumbnail: 'https://via.placeholder.com/300x300', likes: 560, comments: 23 },
];

export default function PixoraSearchResultsPage() {
  const [searchResults] = useState<SearchResult[]>(mockSearchResults);
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('travel');
  const [activeFilter, setActiveFilter] = useState<'all' | 'top' | 'users' | 'hashtags' | 'posts'>('all');

  const filteredResults = activeFilter === 'all' 
    ? searchResults 
    : searchResults.filter(result => {
        if (activeFilter === 'users' && result.type === 'user') return true;
        if (activeFilter === 'hashtags' && result.type === 'hashtag') return true;
        if (activeFilter === 'posts' && result.type === 'post') return true;
        return false;
      });

  const topResults = searchResults.slice(0, 3);

  const handleFollow = (id: string) => {
    console.log(`Following user: ${id}`);
    // In a real app, this would follow the user
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center">
          <div className="flex items-center flex-1">
            <button className="p-2 rounded-full hover:bg-gray-100 mr-2">
              <X className="h-6 w-6" />
            </button>
            
            <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2 flex-1">
              <Search className="h-5 w-5 text-gray-500 mr-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="bg-transparent w-full outline-none"
              />
            </div>
          </div>
          
          <button className="p-2 rounded-full hover:bg-gray-100 ml-2">
            <Settings className="h-6 w-6" />
          </button>
        </div>
        
        {/* Search Filters */}
        <div className="max-w-5xl mx-auto px-4 py-3 flex overflow-x-auto space-x-6">
          <button
            className={`pb-3 font-semibold ${activeFilter === 'all' ? 'text-black border-b-2 border-black' : 'text-gray-500'}`}
            onClick={() => setActiveFilter('all')}
          >
            All
          </button>
          <button
            className={`pb-3 font-semibold ${activeFilter === 'top' ? 'text-black border-b-2 border-black' : 'text-gray-500'}`}
            onClick={() => setActiveFilter('all')}
          >
            Top
          </button>
          <button
            className={`pb-3 font-semibold ${activeFilter === 'users' ? 'text-black border-b-2 border-black' : 'text-gray-500'}`}
            onClick={() => setActiveFilter('users')}
          >
            Users
          </button>
          <button
            className={`pb-3 font-semibold ${activeFilter === 'hashtags' ? 'text-black border-b-2 border-black' : 'text-gray-500'}`}
            onClick={() => setActiveFilter('hashtags')}
          >
            Hashtags
          </button>
          <button
            className={`pb-3 font-semibold ${activeFilter === 'posts' ? 'text-black border-b-2 border-black' : 'text-gray-500'}`}
            onClick={() => setActiveFilter('posts')}
          >
            Posts
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {activeFilter === 'top' ? (
          <div>
            {/* Top Results */}
            <div className="bg-white border-b border-gray-200 p-4">
              <h2 className="font-semibold mb-3">Top</h2>
              <div className="grid grid-cols-3 gap-1">
                {topResults.map((result) => (
                  result.type === 'post' && (
                    <div key={result.id} className="relative aspect-square">
                      <img 
                        src={result.thumbnail} 
                        alt="Post" 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-2">
                        <div className="flex items-center text-white text-xs">
                          <Heart className="h-3 w-3 mr-1" />
                          <span>{result.likes}</span>
                          <MessageCircle className="h-3 w-3 ml-2 mr-1" />
                          <span>{result.comments}</span>
                        </div>
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>
            
            {/* Top Users */}
            <div className="bg-white border-b border-gray-200 p-4">
              <h2 className="font-semibold mb-3">Top Users</h2>
              <div className="space-y-3">
                {searchResults.filter(r => r.type === 'user').slice(0, 3).map((result) => (
                  <div key={result.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <img 
                        src={result.avatar} 
                        alt={result.username} 
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="ml-3">
                        <p className="font-semibold">{result.username}</p>
                        <p className="text-sm text-gray-500">{result.followerCount?.toLocaleString()} followers</p>
                      </div>
                    </div>
                    <button 
                      className="px-4 py-1.5 rounded-lg font-semibold bg-blue-500 text-white"
                      onClick={() => handleFollow(result.id)}
                    >
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div>
            {filteredResults.length === 0 ? (
              <div className="bg-white p-8 text-center">
                <p className="text-gray-500">No results found for "{searchQuery}"</p>
              </div>
            ) : (
              <div>
                {filteredResults.filter(r => r.type === 'user').map((result) => (
                  <div key={result.id} className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
                    <div className="flex items-center">
                      <img 
                        src={result.avatar} 
                        alt={result.username} 
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="ml-3">
                        <p className="font-semibold">{result.username}</p>
                        <p className="text-sm text-gray-500">{result.followerCount?.toLocaleString()} followers</p>
                      </div>
                    </div>
                    <button 
                      className="px-4 py-1.5 rounded-lg font-semibold bg-blue-500 text-white"
                      onClick={() => handleFollow(result.id)}
                    >
                      Follow
                    </button>
                  </div>
                ))}
                
                {filteredResults.filter(r => r.type === 'hashtag').map((result) => (
                  <div key={result.id} className="bg-white border-b border-gray-200 p-4 flex items-center">
                    <Hash className="h-8 w-8 text-gray-500 mr-3" />
                    <div className="flex-1">
                      <p className="font-semibold">#{result.name}</p>
                      <p className="text-sm text-gray-500">{result.postCount?.toLocaleString()} posts</p>
                    </div>
                    <button className="text-blue-500 font-semibold">Follow</button>
                  </div>
                ))}
                
                {filteredResults.filter(r => r.type === 'post').map((result) => (
                  <div key={result.id} className="bg-white border-b border-gray-200 p-4">
                    <div className="relative aspect-square">
                      <img 
                        src={result.thumbnail} 
                        alt="Post" 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-2">
                        <div className="flex items-center text-white text-xs">
                          <Heart className="h-3 w-3 mr-1" />
                          <span>{result.likes}</span>
                          <MessageCircle className="h-3 w-3 ml-2 mr-1" />
                          <span>{result.comments}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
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