'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, Camera, Image, Video, Users, DollarSign, TrendingUp, TrendingDown, Eye, Heart, Star, MapPin, Edit3, Trash2, Copy, Save, AlertTriangle, Grid, List, MoreHorizontal, Calendar, User, CreditCard, Truck, CheckCircle, Clock, AlertCircle, X, Minus, PlusCircle, AlertTriangleIcon, Folder, Tag, Percent, Gift, Award, BarChart2, Activity, Zap, Palette, Layers, Scissors, RotateCcw, Move, ZoomIn, ZoomOut, RotateCw, Download, Share2, Upload } from 'lucide-react';

interface Gallery {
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
  theme: 'minimal' | 'classic' | 'modern' | 'vintage' | 'slideshow';
  layout: 'grid' | 'masonry' | 'carousel' | 'collage';
}

const mockGalleries: Gallery[] = [
  {
    id: 'gallery-1',
    title: 'Nature Wonders',
    description: 'Collection of stunning nature photography',
    coverImage: '/api/placeholder/300/300',
    photoCount: 36,
    views: 2456,
    likes: 187,
    creationDate: '2024-11-15',
    lastUpdated: '2024-12-10',
    status: 'public',
    category: 'Nature',
    tags: ['nature', 'landscape', 'wildlife', 'scenery'],
    isFeatured: true,
    theme: 'modern',
    layout: 'masonry'
  },
  {
    id: 'gallery-2',
    title: 'Urban Photography',
    description: 'Modern city architecture and street photography',
    coverImage: '/api/placeholder/300/300',
    photoCount: 28,
    views: 1789,
    likes: 142,
    creationDate: '2024-11-20',
    lastUpdated: '2024-12-08',
    status: 'public',
    category: 'Urban',
    tags: ['city', 'architecture', 'street', 'urban'],
    isFeatured: false,
    theme: 'classic',
    layout: 'grid'
  },
  {
    id: 'gallery-3',
    title: 'Ocean Adventures',
    description: 'Underwater and coastal photography collection',
    coverImage: '/api/placeholder/300/300',
    photoCount: 42,
    views: 3245,
    likes: 267,
    creationDate: '2024-10-10',
    lastUpdated: '2024-12-05',
    status: 'public',
    category: 'Nature',
    tags: ['ocean', 'underwater', 'coastal', 'sea'],
    isFeatured: true,
    theme: 'slideshow',
    layout: 'carousel'
  },
  {
    id: 'gallery-4',
    title: 'Food Artistry',
    description: 'Artistic shots of various cuisines and dishes',
    coverImage: '/api/placeholder/300/300',
    photoCount: 22,
    views: 1234,
    likes: 89,
    creationDate: '2024-12-01',
    lastUpdated: '2024-12-12',
    status: 'private',
    category: 'Food',
    tags: ['food', 'cuisine', 'still', 'artistic'],
    isFeatured: false,
    theme: 'minimal',
    layout: 'grid'
  },
  {
    id: 'gallery-5',
    title: 'Abstract Expressions',
    description: 'Colorful abstract compositions and patterns',
    coverImage: '/api/placeholder/300/300',
    photoCount: 30,
    views: 1890,
    likes: 156,
    creationDate: '2024-09-15',
    lastUpdated: '2024-11-30',
    status: 'shared',
    category: 'Abstract',
    tags: ['abstract', 'art', 'colorful', 'composition'],
    isFeatured: false,
    theme: 'vintage',
    layout: 'collage'
  },
  {
    id: 'gallery-6',
    title: 'Portrait Series',
    description: 'Professional portrait photography collection',
    coverImage: '/api/placeholder/300/300',
    photoCount: 25,
    views: 1567,
    likes: 123,
    creationDate: '2024-11-05',
    lastUpdated: '2024-12-03',
    status: 'public',
    category: 'Portrait',
    tags: ['portrait', 'people', 'professional', 'headshot'],
    isFeatured: false,
    theme: 'modern',
    layout: 'masonry'
  },
  {
    id: 'gallery-7',
    title: 'Wildlife Safari',
    description: 'Wildlife photography from African safari',
    coverImage: '/api/placeholder/300/300',
    photoCount: 48,
    views: 2876,
    likes: 212,
    creationDate: '2024-08-20',
    lastUpdated: '2024-10-15',
    status: 'public',
    category: 'Wildlife',
    tags: ['wildlife', 'safari', 'animals', 'nature'],
    isFeatured: true,
    theme: 'classic',
    layout: 'carousel'
  },
  {
    id: 'gallery-8',
    title: 'Macro Details',
    description: 'Close-up shots of small subjects and textures',
    coverImage: '/api/placeholder/300/300',
    photoCount: 18,
    views: 987,
    likes: 67,
    creationDate: '2024-12-05',
    lastUpdated: '2024-12-14',
    status: 'private',
    category: 'Macro',
    tags: ['macro', 'close-up', 'details', 'textures'],
    isFeatured: false,
    theme: 'minimal',
    layout: 'grid'
  }
];

const GalleriesPage = () => {
  const [galleries, setGalleries] = useState<Gallery[]>(mockGalleries);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterTheme, setFilterTheme] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredGalleries = galleries.filter(gallery => {
    const matchesSearch = gallery.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          gallery.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          gallery.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || gallery.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || gallery.category === filterCategory;
    const matchesTheme = filterTheme === 'all' || gallery.theme === filterTheme;
    
    return matchesSearch && matchesStatus && matchesCategory && matchesTheme;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'public': return 'bg-green-100 text-green-800';
      case 'private': return 'bg-yellow-100 text-yellow-800';
      case 'shared': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getThemeColor = (theme: string) => {
    switch (theme) {
      case 'minimal': return 'bg-gray-100 text-gray-800';
      case 'classic': return 'bg-blue-100 text-blue-800';
      case 'modern': return 'bg-purple-100 text-purple-800';
      case 'vintage': return 'bg-orange-100 text-orange-800';
      case 'slideshow': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const categories = Array.from(new Set(galleries.map(gallery => gallery.category)));
  const themes = Array.from(new Set(galleries.map(gallery => gallery.theme)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Galleries</h1>
              <p className="text-gray-600 mt-2">Manage your photo galleries</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" />
              Create Gallery
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Image className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Galleries</p>
                <p className="text-2xl font-bold text-gray-900">{galleries.length}</p>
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
                <p className="text-2xl font-bold text-gray-900">{galleries.reduce((sum, gallery) => sum + gallery.photoCount, 0)}</p>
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
                <p className="text-2xl font-bold text-gray-900">{galleries.reduce((sum, gallery) => sum + gallery.views, 0).toLocaleString()}</p>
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
                <p className="text-2xl font-bold text-gray-900">{galleries.reduce((sum, gallery) => sum + gallery.likes, 0)}</p>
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
                  placeholder="Search galleries..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2 flex-wrap">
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
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterTheme}
                  onChange={(e) => setFilterTheme(e.target.value)}
                >
                  <option value="all">All Themes</option>
                  {themes.map(theme => (
                    <option key={theme} value={theme}>{theme.charAt(0).toUpperCase() + theme.slice(1)}</option>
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

        {/* Galleries Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredGalleries.map((gallery) => (
              <div key={gallery.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={gallery.coverImage} 
                    alt={gallery.title} 
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(gallery.status)}`}>
                      {gallery.status.charAt(0).toUpperCase() + gallery.status.slice(1)}
                    </span>
                  </div>
                  {gallery.isFeatured && (
                    <div className="absolute top-2 left-2">
                      <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                        Featured
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-gray-900 truncate">{gallery.title}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${getThemeColor(gallery.theme)}`}>
                      {gallery.theme.charAt(0).toUpperCase() + gallery.theme.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{gallery.description}</p>
                  
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-gray-500">{gallery.category}</span>
                    <span className="text-sm text-gray-500">{gallery.photoCount} photos</span>
                  </div>
                  
                  <div className="mt-4 flex flex-wrap gap-2">
                    {gallery.tags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                        #{tag}
                      </span>
                    ))}
                    {gallery.tags.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                        +{gallery.tags.length - 3}
                      </span>
                    )}
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-500">
                      <Eye className="h-4 w-4 mr-1" />
                      <span>{gallery.views}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Heart className="h-4 w-4 mr-1" />
                      <span>{gallery.likes}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(gallery.lastUpdated).toLocaleDateString()}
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
                      Gallery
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
                      Theme
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredGalleries.map((gallery) => (
                    <tr key={gallery.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <img className="h-10 w-10 rounded-md object-cover" src={gallery.coverImage} alt={gallery.title} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{gallery.title}</div>
                            <div className="text-sm text-gray-500">{gallery.description.substring(0, 30)}...</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {gallery.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {gallery.photoCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {gallery.views}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {gallery.likes}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getThemeColor(gallery.theme)}`}>
                          {gallery.theme.charAt(0).toUpperCase() + gallery.theme.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(gallery.status)}`}>
                          {gallery.status.charAt(0).toUpperCase() + gallery.status.slice(1)}
                        </span>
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
        {filteredGalleries.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Image className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No galleries found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' || filterTheme !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first gallery.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Create Gallery
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GalleriesPage;