'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, Play, Eye, MessageCircle, ThumbsUp, MoreHorizontal, Calendar, TrendingUp, TrendingDown } from 'lucide-react';

interface ShortVideo {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  views: number;
  likes: number;
  comments: number;
  uploadDate: string;
  status: 'published' | 'draft' | 'scheduled' | 'processing';
  engagementRate: number;
  category: string;
}

const mockShorts: ShortVideo[] = [
  {
    id: 's1',
    title: 'Quick Tip: Video Editing Trick',
    thumbnail: '/api/placeholder/180/320',
    duration: '0:45',
    views: 45231,
    likes: 2842,
    comments: 142,
    uploadDate: '2024-12-15',
    status: 'published',
    engagementRate: 15.2,
    category: 'Tips'
  },
  {
    id: 's2',
    title: 'Behind the Scenes: Team Meeting',
    thumbnail: '/api/placeholder/180/320',
    duration: '0:32',
    views: 32156,
    likes: 1987,
    comments: 89,
    uploadDate: '2024-12-14',
    status: 'published',
    engagementRate: 12.1,
    category: 'BTS'
  },
  {
    id: 's3',
    title: 'Product Update in 30 Seconds',
    thumbnail: '/api/placeholder/180/320',
    duration: '0:30',
    views: 67892,
    likes: 4123,
    comments: 215,
    uploadDate: '2024-12-12',
    status: 'published',
    engagementRate: 18.5,
    category: 'Product'
  },
  {
    id: 's4',
    title: 'Daily Tech News Brief',
    thumbnail: '/api/placeholder/180/320',
    duration: '0:58',
    views: 28743,
    likes: 1654,
    comments: 76,
    uploadDate: '2024-12-10',
    status: 'published',
    engagementRate: 11.3,
    category: 'News'
  },
  {
    id: 's5',
    title: 'Quick Tutorial: New Feature',
    thumbnail: '/api/placeholder/180/320',
    duration: '0:42',
    views: 35671,
    likes: 2203,
    comments: 98,
    uploadDate: '2024-12-08',
    status: 'published',
    engagementRate: 14.7,
    category: 'Tutorial'
  },
  {
    id: 's6',
    title: 'Upcoming Shorts Preview',
    thumbnail: '/api/placeholder/180/320',
    duration: '0:00',
    views: 0,
    likes: 0,
    comments: 0,
    uploadDate: '2024-12-20',
    status: 'scheduled',
    engagementRate: 0,
    category: 'Preview'
  },
  {
    id: 's7',
    title: 'Draft: Customer Testimonial',
    thumbnail: '/api/placeholder/180/320',
    duration: '0:00',
    views: 0,
    likes: 0,
    comments: 0,
    uploadDate: '2024-12-18',
    status: 'draft',
    engagementRate: 0,
    category: 'Testimonial'
  },
  {
    id: 's8',
    title: 'Processing: Weekly Highlights',
    thumbnail: '/api/placeholder/180/320',
    duration: '0:00',
    views: 0,
    likes: 0,
    comments: 0,
    uploadDate: '2024-12-22',
    status: 'processing',
    engagementRate: 0,
    category: 'Highlights'
  }
];

const ShortsPage = () => {
  const [shorts, setShorts] = useState<ShortVideo[]>(mockShorts);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredShorts = shorts.filter(short => {
    const matchesSearch = short.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || short.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || short.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const categories = Array.from(new Set(shorts.map(short => short.category)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Shorts</h1>
          <p className="text-gray-600 mt-2">Manage your short-form video content</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Play className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Shorts</p>
                <p className="text-2xl font-bold text-gray-900">{shorts.length}</p>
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
                <p className="text-2xl font-bold text-gray-900">{shorts.reduce((sum, short) => sum + short.views, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <ThumbsUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Likes</p>
                <p className="text-2xl font-bold text-gray-900">{shorts.reduce((sum, short) => sum + short.likes, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <MessageCircle className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Comments</p>
                <p className="text-2xl font-bold text-gray-900">{shorts.reduce((sum, short) => sum + short.comments, 0).toLocaleString()}</p>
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
                  placeholder="Search shorts..."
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
                  <option value="processing">Processing</option>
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
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" />
              Create Short
            </button>
          </div>
        </div>

        {/* Shorts Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredShorts.map((short) => (
            <div key={short.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
              <div className="relative">
                <img 
                  src={short.thumbnail} 
                  alt={short.title} 
                  className="w-full h-48 object-cover"
                />
                <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                  {short.duration}
                </div>
                <div className="absolute top-2 left-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(short.status)}`}>
                    {short.status.charAt(0).toUpperCase() + short.status.slice(1)}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-medium text-gray-900 truncate">{short.title}</h3>
                <div className="mt-2 flex items-center text-sm text-gray-500">
                  <Calendar className="h-4 w-4 mr-1" />
                  {new Date(short.uploadDate).toLocaleDateString()}
                </div>
                <div className="mt-3 flex justify-between text-sm">
                  <div className="flex items-center">
                    <Eye className="h-4 w-4 mr-1 text-gray-400" />
                    <span>{short.views.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center">
                    <ThumbsUp className="h-4 w-4 mr-1 text-gray-400" />
                    <span>{short.likes.toLocaleString()}</span>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center">
                    <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                    <span className="text-sm font-medium">{short.engagementRate}%</span>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredShorts.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Play className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No shorts found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' 
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first short video.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Create Short
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShortsPage;