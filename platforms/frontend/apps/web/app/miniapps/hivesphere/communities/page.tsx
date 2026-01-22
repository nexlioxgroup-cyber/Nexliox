'use client';

import { useState, useEffect } from 'react';
import { Users, Search, Plus, Star, TrendingUp, Clock, ChevronRight, Filter, Grid, List } from 'lucide-react';

// Mock data for communities
const mockCommunities = [
  {
    id: '1',
    name: 'r/reactjs',
    description: 'A community for React developers',
    members: 245000,
    online: 3400,
    icon: 'https://via.placeholder.com/40x40/61DAFB/ffffff?text=R',
    isSubscribed: true,
    isFavorite: true,
  },
  {
    id: '2',
    name: 'r/webdev',
    description: 'For web developers of all levels',
    members: 189000,
    online: 2800,
    icon: 'https://via.placeholder.com/40x40/FF6B00/ffffff?text=W',
    isSubscribed: true,
    isFavorite: false,
  },
  {
    id: '3',
    name: 'r/typescript',
    description: 'TypeScript programming language community',
    members: 156000,
    online: 1900,
    icon: 'https://via.placeholder.com/40x40/3178C6/ffffff?text=TS',
    isSubscribed: false,
    isFavorite: true,
  },
  {
    id: '4',
    name: 'r/javascript',
    description: 'All about JavaScript',
    members: 312000,
    online: 4200,
    icon: 'https://via.placeholder.com/40x40/F7DF1E/000000?text=JS',
    isSubscribed: true,
    isFavorite: false,
  },
  {
    id: '5',
    name: 'r/programming',
    description: 'For all things programming',
    members: 420000,
    online: 5600,
    icon: 'https://via.placeholder.com/40x40/000000/ffffff?text=P',
    isSubscribed: false,
    isFavorite: false,
  },
  {
    id: '6',
    name: 'r/nextjs',
    description: 'The Next.js framework community',
    members: 89000,
    online: 1200,
    icon: 'https://via.placeholder.com/40x40/000000/ffffff?text=N',
    isSubscribed: true,
    isFavorite: false,
  },
];

const HiveSphereCommunitiesPage = () => {
  const [communities, setCommunities] = useState(mockCommunities);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'members' | 'online' | 'new'>('members');
  const [filter, setFilter] = useState<'all' | 'subscribed' | 'favorites'>('all');

  // Filter communities based on search and filter
  const filteredCommunities = communities.filter(community => {
    const matchesSearch = community.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          community.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filter === 'subscribed') {
      return matchesSearch && community.isSubscribed;
    } else if (filter === 'favorites') {
      return matchesSearch && community.isFavorite;
    } else {
      return matchesSearch;
    }
  });

  // Sort communities
  const sortedCommunities = [...filteredCommunities].sort((a, b) => {
    if (sortBy === 'members') {
      return b.members - a.members;
    } else if (sortBy === 'online') {
      return b.online - a.online;
    } else {
      return a.name.localeCompare(b.name); // 'new' - just sort by name for now
    }
  });

  const toggleFavorite = (id: string) => {
    setCommunities(communities.map(community => 
      community.id === id ? { ...community, isFavorite: !community.isFavorite } : community
    ));
  };

  const toggleSubscription = (id: string) => {
    setCommunities(communities.map(community => 
      community.id === id ? { ...community, isSubscribed: !community.isSubscribed } : community
    ));
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="px-4 py-3 flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">Communities</h1>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full flex items-center">
              <Plus className="h-4 w-4 mr-1" />
              Create Community
            </button>
          </div>
        </header>

        {/* Search and Filters */}
        <div className="bg-white p-4 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search communities..."
                className="w-full bg-gray-100 border border-gray-300 rounded-full pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div className="flex space-x-2">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-gray-200 text-gray-900' : 'text-gray-500'}`}
              >
                <Grid className="h-5 w-5" />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-gray-200 text-gray-900' : 'text-gray-500'}`}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-4">
            <button 
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-full text-sm ${
                filter === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All
            </button>
            <button 
              onClick={() => setFilter('subscribed')}
              className={`px-3 py-1 rounded-full text-sm ${
                filter === 'subscribed' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Subscribed
            </button>
            <button 
              onClick={() => setFilter('favorites')}
              className={`px-3 py-1 rounded-full text-sm ${
                filter === 'favorites' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Favorites
            </button>
            
            <div className="ml-auto flex items-center space-x-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'members' | 'online' | 'new')}
                className="bg-gray-100 border border-gray-300 rounded-full px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="members">Members</option>
                <option value="online">Online</option>
                <option value="new">New</option>
              </select>
            </div>
          </div>
        </div>

        {/* Communities List */}
        <div className="p-4">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sortedCommunities.map((community) => (
                <div key={community.id} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center">
                    <img 
                      src={community.icon} 
                      alt={community.name} 
                      className="w-12 h-12 rounded-full mr-3"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center">
                        <h3 className="font-bold text-gray-900 truncate">{community.name}</h3>
                        <button 
                          onClick={() => toggleFavorite(community.id)}
                          className="ml-2 text-gray-400 hover:text-yellow-500"
                        >
                          <Star className={`h-4 w-4 ${community.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                        </button>
                      </div>
                      <p className="text-gray-600 text-sm truncate">{community.description}</p>
                      <div className="flex items-center text-xs text-gray-500 mt-1">
                        <span>{community.members.toLocaleString()} members</span>
                        <span className="mx-1">•</span>
                        <span>{community.online.toLocaleString()} online</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-3 flex space-x-2">
                    <button 
                      onClick={() => toggleSubscription(community.id)}
                      className={`flex-1 py-1 rounded-full text-sm ${
                        community.isSubscribed 
                          ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {community.isSubscribed ? 'Subscribed' : 'Join'}
                    </button>
                    <button className="p-1 rounded-full hover:bg-gray-200">
                      <ChevronRight className="h-5 w-5 text-gray-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {sortedCommunities.map((community) => (
                <div key={community.id} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center">
                    <img 
                      src={community.icon} 
                      alt={community.name} 
                      className="w-12 h-12 rounded-full mr-4"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center">
                            <h3 className="font-bold text-gray-900">{community.name}</h3>
                            <button 
                              onClick={() => toggleFavorite(community.id)}
                              className="ml-2 text-gray-400 hover:text-yellow-500"
                            >
                              <Star className={`h-4 w-4 ${community.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                            </button>
                          </div>
                          <p className="text-gray-600 text-sm mt-1">{community.description}</p>
                          <div className="flex items-center text-xs text-gray-500 mt-1">
                            <span>{community.members.toLocaleString()} members</span>
                            <span className="mx-1">•</span>
                            <span>{community.online.toLocaleString()} online</span>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => toggleSubscription(community.id)}
                            className={`px-3 py-1 rounded-full text-sm ${
                              community.isSubscribed 
                                ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                          >
                            {community.isSubscribed ? 'Subscribed' : 'Join'}
                          </button>
                          <button className="p-1 rounded-full hover:bg-gray-200">
                            <ChevronRight className="h-5 w-5 text-gray-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="hidden lg:block fixed right-4 top-24 w-80">
          <div className="bg-white rounded-lg shadow p-4 mb-4">
            <h3 className="font-bold text-gray-900 mb-3">Trending Communities</h3>
            <div className="space-y-3">
              {['r/ai', 'r/blockchain', 'r/web3', 'r/cybersecurity', 'r/datascience'].map((name, index) => (
                <div key={name} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center mr-2">
                      <TrendingUp className="h-4 w-4 text-gray-600" />
                    </div>
                    <span className="font-medium text-gray-900">{name}</span>
                  </div>
                  <span className="text-xs text-gray-500">{[125, 89, 67, 143, 98][index]}k</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-bold text-gray-900 mb-3">Your Communities</h3>
            <div className="space-y-3">
              {communities.filter(c => c.isSubscribed).slice(0, 5).map((community) => (
                <div key={community.id} className="flex items-center">
                  <img 
                    src={community.icon} 
                    alt={community.name} 
                    className="w-8 h-8 rounded-full mr-2"
                  />
                  <span className="text-gray-900">{community.name}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default HiveSphereCommunitiesPage;