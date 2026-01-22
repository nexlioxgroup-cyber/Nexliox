'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, Camera, Image, Video, Users, DollarSign, TrendingUp, TrendingDown, Eye, Heart, Star, MapPin, Edit3, Trash2, Copy, Save, AlertTriangle, Grid, List, MoreHorizontal, Calendar, User, CreditCard, Truck, CheckCircle, Clock, AlertCircle, X, Minus, PlusCircle, AlertTriangleIcon, Folder, Tag, Percent, Gift, Award, BarChart2, Activity, Zap, Palette, Layers, Scissors, RotateCcw, Move, ZoomIn, ZoomOut, RotateCw, Download, Share2, Upload } from 'lucide-react';

interface Photo {
  id: string;
  title: string;
  description: string;
  category: string;
  likes: number;
  views: number;
  downloads: number;
  uploadDate: string;
  status: 'published' | 'draft' | 'scheduled' | 'private';
  tags: string[];
  fileSize: string;
  resolution: string;
  image: string;
  rating: number;
}

const mockPhotos: Photo[] = [
  {
    id: '1',
    title: 'Mountain Landscape',
    description: 'Beautiful mountain landscape at sunrise',
    category: 'Nature',
    likes: 124,
    views: 1254,
    downloads: 45,
    uploadDate: '2024-12-15',
    status: 'published',
    tags: ['nature', 'mountains', 'landscape', 'sunrise'],
    fileSize: '4.2 MB',
    resolution: '4000x3000',
    image: '/api/placeholder/300/300',
    rating: 4.8
  },
  {
    id: '2',
    title: 'City Skyline',
    description: 'Modern city skyline at night',
    category: 'Urban',
    likes: 89,
    views: 892,
    downloads: 28,
    uploadDate: '2024-12-14',
    status: 'published',
    tags: ['city', 'skyline', 'night', 'urban'],
    fileSize: '3.8 MB',
    resolution: '4000x2250',
    image: '/api/placeholder/300/300',
    rating: 4.5
  },
  {
    id: '3',
    title: 'Ocean Sunset',
    description: 'Peaceful ocean sunset with waves',
    category: 'Nature',
    likes: 201,
    views: 2156,
    downloads: 67,
    uploadDate: '2024-12-12',
    status: 'published',
    tags: ['ocean', 'sunset', 'water', 'beach'],
    fileSize: '5.1 MB',
    resolution: '4000x2667',
    image: '/api/placeholder/300/300',
    rating: 4.9
  },
  {
    id: '4',
    title: 'Forest Path',
    description: 'Mystical forest path with sun rays',
    category: 'Nature',
    likes: 76,
    views: 789,
    downloads: 22,
    uploadDate: '2024-12-10',
    status: 'published',
    tags: ['forest', 'nature', 'path', 'trees'],
    fileSize: '3.5 MB',
    resolution: '4000x2667',
    image: '/api/placeholder/300/300',
    rating: 4.3
  },
  {
    id: '5',
    title: 'Coffee Cup',
    description: 'Artistic shot of coffee cup with steam',
    category: 'Food',
    likes: 54,
    views: 543,
    downloads: 15,
    uploadDate: '2024-12-08',
    status: 'published',
    tags: ['coffee', 'food', 'still', 'minimal'],
    fileSize: '2.9 MB',
    resolution: '3000x3000',
    image: '/api/placeholder/300/300',
    rating: 4.1
  },
  {
    id: '6',
    title: 'Abstract Art',
    description: 'Colorful abstract art composition',
    category: 'Abstract',
    likes: 142,
    views: 1567,
    downloads: 38,
    uploadDate: '2024-12-05',
    status: 'published',
    tags: ['abstract', 'art', 'colorful', 'composition'],
    fileSize: '4.7 MB',
    resolution: '4000x4000',
    image: '/api/placeholder/300/300',
    rating: 4.6
  },
  {
    id: '7',
    title: 'Portrait of a Woman',
    description: 'Professional portrait of a woman',
    category: 'Portrait',
    likes: 98,
    views: 987,
    downloads: 25,
    uploadDate: '2024-12-03',
    status: 'published',
    tags: ['portrait', 'woman', 'professional', 'headshot'],
    fileSize: '4.1 MB',
    resolution: '3000x4000',
    image: '/api/placeholder/300/300',
    rating: 4.4
  },
  {
    id: '8',
    title: 'Wildlife Photography',
    description: 'Close-up of a deer in the forest',
    category: 'Wildlife',
    likes: 187,
    views: 1876,
    downloads: 52,
    uploadDate: '2024-12-01',
    status: 'published',
    tags: ['wildlife', 'deer', 'forest', 'animal'],
    fileSize: '4.9 MB',
    resolution: '4000x2667',
    image: '/api/placeholder/300/300',
    rating: 4.7
  }
];

const PhotosPage = () => {
  const [photos, setPhotos] = useState<Photo[]>(mockPhotos);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredPhotos = photos.filter(photo => {
    const matchesSearch = photo.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          photo.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          photo.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || photo.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || photo.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'private': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const categories = Array.from(new Set(photos.map(photo => photo.category)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Photos</h1>
              <p className="text-gray-600 mt-2">Manage your photo collection</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Upload className="h-4 w-4" />
              Upload Photo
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
                <p className="text-sm font-medium text-gray-600">Total Photos</p>
                <p className="text-2xl font-bold text-gray-900">{photos.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">{photos.reduce((sum, photo) => sum + photo.views, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Heart className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Likes</p>
                <p className="text-2xl font-bold text-gray-900">{photos.reduce((sum, photo) => sum + photo.likes, 0)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Download className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Downloads</p>
                <p className="text-2xl font-bold text-gray-900">{photos.reduce((sum, photo) => sum + photo.downloads, 0)}</p>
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
                  placeholder="Search photos..."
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
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="private">Private</option>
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

        {/* Photos Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPhotos.map((photo) => (
              <div key={photo.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={photo.image} 
                    alt={photo.title} 
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(photo.status)}`}>
                      {photo.status.charAt(0).toUpperCase() + photo.status.slice(1)}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-gray-900 truncate">{photo.title}</h3>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 mr-1" />
                      <span className="text-sm font-medium">{photo.rating}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{photo.description}</p>
                  
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-gray-500">{photo.category}</span>
                    <span className="text-sm text-gray-500">{photo.resolution}</span>
                  </div>
                  
                  <div className="mt-4 flex flex-wrap gap-2">
                    {photo.tags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                        #{tag}
                      </span>
                    ))}
                    {photo.tags.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                        +{photo.tags.length - 3}
                      </span>
                    )}
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-500">
                      <Eye className="h-4 w-4 mr-1" />
                      <span>{photo.views}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Heart className="h-4 w-4 mr-1" />
                      <span>{photo.likes}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Download className="h-4 w-4 mr-1" />
                      <span>{photo.downloads}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex gap-2">
                    <button className="flex-1 py-2 px-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                      Edit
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
                      Photo
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Resolution
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Views
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Likes
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Downloads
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
                  {filteredPhotos.map((photo) => (
                    <tr key={photo.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <img className="h-10 w-10 rounded-md object-cover" src={photo.image} alt={photo.title} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{photo.title}</div>
                            <div className="text-sm text-gray-500">{new Date(photo.uploadDate).toLocaleDateString()}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {photo.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {photo.resolution}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {photo.views}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {photo.likes}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {photo.downloads}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(photo.status)}`}>
                          {photo.status.charAt(0).toUpperCase() + photo.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button className="text-blue-600 hover:text-blue-900 mr-3">Edit</button>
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
        {filteredPhotos.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Image className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No photos found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' 
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by uploading your first photo.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Upload className="h-4 w-4 mr-2" />
                Upload Photo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhotosPage;