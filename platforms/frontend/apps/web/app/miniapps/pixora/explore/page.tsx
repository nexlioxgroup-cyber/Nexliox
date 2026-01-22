'use client';

import React, { useState } from 'react';
import { Search, Heart, MessageCircle, Share, Bookmark, Filter, Grid, List } from 'lucide-react';

// Mock data for explore content
const mockExploreContent = [
  {
    id: '1',
    user: 'CreativePhotographer',
    username: '@creativephoto',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=CP',
    image: 'https://via.placeholder.com/300x300/3b82f6/ffffff?text=Photo',
    likes: 1245,
    comments: 89,
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: '2',
    user: 'ArtisticVibes',
    username: '@artisticvibes',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=AV',
    image: 'https://via.placeholder.com/300x300/ef4444/ffffff?text=Art',
    likes: 2890,
    comments: 156,
    isLiked: true,
    isBookmarked: false,
  },
  {
    id: '3',
    user: 'NatureExplorer',
    username: '@naturexplorer',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=NE',
    image: 'https://via.placeholder.com/300x300/10b981/ffffff?text=Nature',
    likes: 567,
    comments: 32,
    isLiked: false,
    isBookmarked: true,
  },
  {
    id: '4',
    user: 'UrbanShots',
    username: '@urbanshots',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=US',
    image: 'https://via.placeholder.com/300x300/8b5cf6/ffffff?text=Urban',
    likes: 3421,
    comments: 210,
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: '5',
    user: 'StreetLife',
    username: '@streetlife',
    avatar: 'https://via.placeholder.com/40x40/f59e0b/ffffff?text=SL',
    image: 'https://via.placeholder.com/300x300/f59e0b/ffffff?text=Street',
    likes: 1876,
    comments: 78,
    isLiked: true,
    isBookmarked: true,
  },
  {
    id: '6',
    user: 'PortraitMaster',
    username: '@portraitmaster',
    avatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=PM',
    image: 'https://via.placeholder.com/300x300/ec4899/ffffff?text=Portrait',
    likes: 923,
    comments: 45,
    isLiked: false,
    isBookmarked: false,
  },
];

const categories = [
  'All', 'Photography', 'Art', 'Nature', 'Urban', 'Portrait', 'Cinematic', 'AI-Generated'
];

const PixoraExplorePage = () => {
  const [content, setContent] = useState(mockExploreContent);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [searchQuery, setSearchQuery] = useState('');

  // Filter content by category
  const filteredContent = content.filter(item => {
    if (selectedCategory === 'All') return true;
    return item.user.toLowerCase().includes(selectedCategory.toLowerCase()) ||
           item.username.toLowerCase().includes(selectedCategory.toLowerCase());
  });

  // Filter by search query
  const searchedContent = filteredContent.filter(item => {
    return item.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
           item.username.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleLike = (id: string) => {
    setContent(content.map(item => 
      item.id === id ? { ...item, isLiked: !item.isLiked, likes: item.isLiked ? item.likes - 1 : item.likes + 1 } : item
    ));
  };

  const handleBookmark = (id: string) => {
    setContent(content.map(item => 
      item.id === id ? { ...item, isBookmarked: !item.isBookmarked } : item
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <header className="border-b border-gray-200 pb-4">
          <h1 className="text-2xl font-bold">Explore</h1>
          <p className="text-gray-600">Discover amazing visual content from creators</p>
        </header>
        
        <div className="mt-6">
          {/* Search and Filters */}
          <div className="flex flex-wrap justify-between items-center mb-6">
            <div className="relative flex-1 max-w-xl mr-4">
              <input
                type="text"
                placeholder="Search creators, tags, or content..."
                className="w-full border border-gray-300 rounded-full px-4 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            
            <div className="flex items-center space-x-2">
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100">
                <Filter className="h-5 w-5" />
              </button>
              <button 
                className={`p-2 ${viewMode === 'grid' ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-5 w-5" />
              </button>
              <button 
                className={`p-2 ${viewMode === 'list' ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
                onClick={() => setViewMode('list')}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          {/* Categories */}
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((category) => (
              <button
                key={category}
                className={`px-4 py-2 rounded-full text-sm ${
                  selectedCategory === category
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
          
          {/* Content Grid/List */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {searchedContent.map((item) => (
                <div key={item.id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                  <div className="relative">
                    <img 
                      src={item.image} 
                      alt={`${item.user}'s content`} 
                      className="w-full h-64 object-cover"
                    />
                    <div className="absolute top-2 right-2 flex space-x-2">
                      <button 
                        className={`p-2 rounded-full ${item.isLiked ? 'bg-red-500 text-white' : 'bg-white text-gray-700'} shadow-md`}
                        onClick={() => handleLike(item.id)}
                      >
                        <Heart className={`h-4 w-4 ${item.isLiked ? 'fill-current' : ''}`} />
                      </button>
                      <button 
                        className={`p-2 rounded-full ${item.isBookmarked ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'} shadow-md`}
                        onClick={() => handleBookmark(item.id)}
                      >
                        <Bookmark className={`h-4 w-4 ${item.isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-3">
                    <div className="flex items-center space-x-2 mb-2">
                      <img 
                        src={item.avatar} 
                        alt={item.user} 
                        className="w-8 h-8 rounded-full"
                      />
                      <div>
                        <div className="font-semibold text-sm">{item.user}</div>
                        <div className="text-xs text-gray-500">{item.username}</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between text-sm text-gray-600">
                      <div className="flex items-center space-x-3">
                        <span className="flex items-center">
                          <Heart className="h-4 w-4 mr-1" />
                          {item.likes}
                        </span>
                        <span className="flex items-center">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          {item.comments}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {searchedContent.map((item) => (
                <div key={item.id} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                  <div className="flex">
                    <img 
                      src={item.image} 
                      alt={`${item.user}'s content`} 
                      className="w-32 h-32 object-cover"
                    />
                    
                    <div className="flex-1 p-4">
                      <div className="flex justify-between">
                        <div className="flex items-center space-x-2">
                          <img 
                            src={item.avatar} 
                            alt={item.user} 
                            className="w-8 h-8 rounded-full"
                          />
                          <div>
                            <div className="font-semibold text-sm">{item.user}</div>
                            <div className="text-xs text-gray-500">{item.username}</div>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <button 
                            className={`p-2 rounded-full ${item.isLiked ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                            onClick={() => handleLike(item.id)}
                          >
                            <Heart className={`h-4 w-4 ${item.isLiked ? 'fill-current' : ''}`} />
                          </button>
                          <button 
                            className={`p-2 rounded-full ${item.isBookmarked ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                            onClick={() => handleBookmark(item.id)}
                          >
                            <Bookmark className={`h-4 w-4 ${item.isBookmarked ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="mt-3 flex justify-between text-sm text-gray-600">
                        <div className="flex space-x-4">
                          <span className="flex items-center">
                            <Heart className="h-4 w-4 mr-1" />
                            {item.likes}
                          </span>
                          <span className="flex items-center">
                            <MessageCircle className="h-4 w-4 mr-1" />
                            {item.comments}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* Empty state */}
          {searchedContent.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">No content found</h3>
              <p className="text-gray-500 mb-4">
                {searchQuery === '' && selectedCategory === 'All'
                  ? "There's no content to explore yet. Try a different category." 
                  : `No content matches your search for "${searchQuery}".`}
              </p>
              <button 
                className="text-blue-600 hover:text-blue-800"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PixoraExplorePage;