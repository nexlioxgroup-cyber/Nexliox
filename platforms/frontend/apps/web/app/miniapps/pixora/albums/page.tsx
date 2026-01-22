'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, Camera, Image, Video, Users, DollarSign, TrendingUp, TrendingDown, Eye, Heart, Star, MapPin, Edit3, Trash2, Copy, Save, AlertTriangle, Grid, List, MoreHorizontal, Calendar, User, CreditCard, Truck, CheckCircle, Clock, AlertCircle, X, Minus, PlusCircle, AlertTriangleIcon, Folder, Tag, Percent, Gift, Award, BarChart2, Activity, Zap, Palette, Layers, Scissors, RotateCcw, Move, ZoomIn, ZoomOut, RotateCw, Download, Share2, Upload } from 'lucide-react';

interface Album {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  photoCount: number;
  views: number;
  likes: number;
  creationDate: string;
  lastUpdated: string;
  status: 'public' | 'private' | 'shared';
  category: string;
  tags: string[];
  isFeatured: boolean;
}

const mockAlbums: Album[] = [
  {
    id: 'album-1',
    title: 'Mountain Adventures',
    description: 'Collection of mountain landscapes and hiking adventures',
    coverImage: '/api/placeholder/300/300',
    photoCount: 24,
    views: 1254,
    likes: 89,
    creationDate: '2024-11-15',
    lastUpdated: '2024-12-10',
    status: 'public',
    category: 'Nature',
    tags: ['mountains', 'adventure', 'landscape', 'hiking'],
    isFeatured: true
  },
  {
    id: 'album-2',
    title: 'Urban Landscapes',
    description: 'Modern city architecture and street photography',
    coverImage: '/api/placeholder/300/300',
    photoCount: 18,
    views: 892,
    likes: 67,
    creationDate: '2024-11-20',
    lastUpdated: '2024-12-08',
    status: 'public',
    category: 'Urban',
    tags: ['city', 'architecture', 'street', 'urban'],
    isFeatured: false
  },
  {
    id: 'album-3',
    title: 'Ocean Wonders',
    description: 'Underwater and coastal photography collection',
    coverImage: '/api/placeholder/300/300',
    photoCount: 32,
    views: 2156,
    likes: 142,
    creationDate: '2024-10-10',
    lastUpdated: '2024-12-05',
    status: 'public',
    category: 'Nature',
    tags: ['ocean', 'underwater', 'coastal', 'sea'],
    isFeatured: true
  },
  {
    id: 'album-4',
    title: 'Food Photography',
    description: 'Artistic shots of various cuisines and dishes',
    coverImage: '/api/placeholder/300/300',
    photoCount: 15,
    views: 789,
    likes: 54,
    creationDate: '2024-12-01',
    lastUpdated: '2024-12-12',
    status: 'private',
    category: 'Food',
    tags: ['food', 'cuisine', 'still', 'artistic'],
    isFeatured: false
  },
  {
    id: 'album-5',
    title: 'Abstract Art',
    description: 'Colorful abstract compositions and patterns',
    coverImage: '/api/placeholder/300/300',
    photoCount: 28,
    views: 1567,
    likes: 98,
    creationDate: '2024-09-15',
    lastUpdated: '2024-11-30',
    status: 'shared',
    category: 'Abstract',
    tags: ['abstract', 'art', 'colorful', 'composition'],
    isFeatured: false
  },
  {
    id: 'album-6',
    title: 'Portrait Collection',
    description: 'Professional portrait photography',
    coverImage: '/api/placeholder/300/300',
    photoCount: 22,
    views: 987,
    likes: 76,
    creationDate: '2024-11-05',
    lastUpdated: '2024-12-03',
    status: 'public',
    category: 'Portrait',
    tags: ['portrait', 'people', 'professional', 'headshot'],
    isFeatured: false
  },
  {
    id: 'album-7',
    title: 'Wildlife Safari',
    description: 'Wildlife photography from African safari',
    coverImage: '/api/placeholder/300/300',
    photoCount: 42,
    views: 1876,
    likes: 124,
    creationDate: '2024-08-20',
    lastUpdated: '2024-10-15',
    status: 'public',
    category: 'Wildlife',
    tags: ['wildlife', 'safari', 'animals', 'nature'],
    isFeatured: true
  },
  {
    id: 'album-8',
    title: 'Macro Photography',
    description: 'Close-up shots of small subjects',
    coverImage: '/api/placeholder/300/300',
    photoCount: 19,
    views: 543,
    likes: 32,
    creationDate: '2024-12-05',
    lastUpdated: '2024-12-14',
    status: 'private',
    category: 'Macro',
    tags: ['macro', 'close-up', 'details', 'small'],
    isFeatured: false
  }
];

const AlbumsPage = () => {
  const [albums, setAlbums] = useState<Album[]>(mockAlbums);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredAlbums = albums.filter(album => {
    const matchesSearch = album.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          album.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          album.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || album.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || album.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'public': return 'bg-green-100 text-green-800';
      case 'private': return 'bg-yellow-100 text-yellow-800';
      case 'shared': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const categories = Array.from(new Set(albums.map(album => album.category)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Albums</h1>
              <p className="text-gray-600 mt-2">Manage your photo albums</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" />
              Create Album
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Folder className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Albums</p>
                <p className="text-2xl font-bold text-gray-900">{albums.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Image className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Photos</p>
                <p className="text-2xl font-bold text-gray-900">{albums.reduce((sum, album) => sum + album.photoCount, 0)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Eye className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">{albums.reduce((sum, album) => sum + album.views, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Heart className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Likes</p>
                <p className="text-2xl font-bold text-gray-900">{albums.reduce((sum, album) => sum + album.likes, 0)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search albums..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                  <option value="shared">Shared</option>
                </select>
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-5 w-5" />
              </button>
              <button 
                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
                onClick={() => setViewMode('list')}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Albums Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAlbums.map((album) => (
              <div key={album.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={album.coverImage} 
                    alt={album.title} 
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(album.status)}`}>
                      {album.status.charAt(0).toUpperCase() + album.status.slice(1)}
                    </span>
                  </div>
                  {album.isFeatured && (
                    <div className="absolute top-2 left-2">
                      <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                        Featured
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-gray-900 truncate">{album.title}</h3>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 mr-1" />
                      <span className="text-sm font-medium">
                        {(album.likes / Math.max(1, album.views / 1000)).toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{album.description}</p>
                  
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-gray-500">{album.category}</span>
                    <span className="text-sm text-gray-500">{album.photoCount} photos</span>
                  </div>
                  
                  <div className="mt-4 flex flex-wrap gap-2">
                    {album.tags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                        #{tag}
                      </span>
                    ))}
                    {album.tags.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                        +{album.tags.length - 3}
                      </span>
                    )}
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-500">
                      <Eye className="h-4 w-4 mr-1" />
                      <span>{album.views}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Heart className="h-4 w-4 mr-1" />
                      <span>{album.likes}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(album.lastUpdated).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <div className="mt-4 flex gap-2">
                    <button className="flex-1 py-2 px-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                      View
                    </button>
                    <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Album
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Photos
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Views
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Likes
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Updated
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredAlbums.map((album) => (
                    <tr key={album.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <img className="h-10 w-10 rounded-md object-cover" src={album.coverImage} alt={album.title} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{album.title}</div>
                            <div className="text-sm text-gray-500">{album.description.substring(0, 30)}...</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {album.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {album.photoCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {album.views}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {album.likes}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(album.status)}`}>
                          {album.status.charAt(0).toUpperCase() + album.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(album.lastUpdated).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button className="text-blue-600 hover:text-blue-900 mr-3">View</button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredAlbums.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Folder className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No albums found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' 
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first album.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Create Album
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlbumsPage;