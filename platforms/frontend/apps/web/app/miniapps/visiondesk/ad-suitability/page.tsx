'use client';

import React, { useState } from 'react';
import { Search, Filter, Shield, AlertTriangle, Check, X, Eye, Clock, Calendar, User, MoreHorizontal, Download, Upload, RotateCcw, Play, Pause, Volume2, Settings, Target, TrendingUp, TrendingDown } from 'lucide-react';

interface AdSuitability {
  id: string;
  title: string;
  thumbnail: string;
  status: 'suitable' | 'unsuitable' | 'reviewed' | 'pending' | 'limited';
  date: string;
  duration: string;
  views: number;
  category: string;
  contentRating: 'G' | 'PG' | 'PG-13' | 'R' | 'NC-17';
  advertiserSafety: 'high' | 'medium' | 'low';
  contentMatch: boolean;
  brandSafety: boolean;
  compliance: boolean;
  reason?: string;
  region: string;
  revenueImpact: number;
  adType: string[];
}

const mockAdSuitability: AdSuitability[] = [
  {
    id: 'as1',
    title: 'Introduction to VisionDesk Platform',
    thumbnail: '/api/placeholder/320/180',
    status: 'suitable',
    date: '2024-12-15',
    duration: '12:34',
    views: 12500,
    category: 'Education',
    contentRating: 'G',
    advertiserSafety: 'high',
    contentMatch: true,
    brandSafety: true,
    compliance: true,
    region: 'Global',
    revenueImpact: 150,
    adType: ['Display', 'Video']
  },
  {
    id: 'as2',
    title: 'Advanced Analytics Dashboard',
    thumbnail: '/api/placeholder/320/180',
    status: 'pending',
    date: '2024-12-14',
    duration: '8:45',
    views: 8900,
    category: 'Technology',
    contentRating: 'PG',
    advertiserSafety: 'medium',
    contentMatch: true,
    brandSafety: false,
    compliance: true,
    reason: 'Contains some technical terms',
    region: 'US, CA',
    revenueImpact: 120,
    adType: ['Display']
  },
  {
    id: 'as3',
    title: 'New Feature Release - December 2024',
    thumbnail: '/api/placeholder/320/180',
    status: 'unsuitable',
    date: '2024-12-12',
    duration: '10:22',
    views: 21000,
    category: 'Technology',
    contentRating: 'PG-13',
    advertiserSafety: 'low',
    contentMatch: false,
    brandSafety: false,
    compliance: false,
    reason: 'Contains competitive content',
    region: 'Global',
    revenueImpact: 0,
    adType: []
  },
  {
    id: 'as4',
    title: 'Behind the Scenes - VisionDesk Team',
    thumbnail: '/api/placeholder/320/180',
    status: 'reviewed',
    date: '2024-12-10',
    duration: '6:15',
    views: 5200,
    category: 'People & Blogs',
    contentRating: 'G',
    advertiserSafety: 'high',
    contentMatch: true,
    brandSafety: true,
    compliance: true,
    region: 'Global',
    revenueImpact: 85,
    adType: ['Video', 'Overlay']
  },
  {
    id: 'as5',
    title: 'How to Optimize Your Content Strategy',
    thumbnail: '/api/placeholder/320/180',
    status: 'limited',
    date: '2024-12-08',
    duration: '15:30',
    views: 18700,
    category: 'Education',
    contentRating: 'PG',
    advertiserSafety: 'medium',
    contentMatch: true,
    brandSafety: true,
    compliance: false,
    reason: 'Contains some promotional content',
    region: 'Global',
    revenueImpact: 95,
    adType: ['Display']
  },
  {
    id: 'as6',
    title: 'Weekly Content Planning Session',
    thumbnail: '/api/placeholder/320/180',
    status: 'suitable',
    date: '2024-12-05',
    duration: '9:12',
    views: 7800,
    category: 'Education',
    contentRating: 'G',
    advertiserSafety: 'high',
    contentMatch: true,
    brandSafety: true,
    compliance: true,
    region: 'US',
    revenueImpact: 110,
    adType: ['Video', 'Display', 'Overlay']
  },
  {
    id: 'as7',
    title: 'Customer Success Story',
    thumbnail: '/api/placeholder/320/180',
    status: 'pending',
    date: '2024-12-03',
    duration: '11:45',
    views: 15600,
    category: 'People & Blogs',
    contentRating: 'PG',
    advertiserSafety: 'medium',
    contentMatch: true,
    brandSafety: false,
    compliance: true,
    reason: 'Contains user-generated content',
    region: 'Global',
    revenueImpact: 105,
    adType: ['Display']
  },
  {
    id: 'as8',
    title: 'Upcoming Features Preview',
    thumbnail: '/api/placeholder/320/180',
    status: 'unsuitable',
    date: '2024-12-01',
    duration: '14:20',
    views: 22500,
    category: 'Technology',
    contentRating: 'PG-13',
    advertiserSafety: 'low',
    contentMatch: false,
    brandSafety: false,
    compliance: false,
    reason: 'Contains competitor mentions',
    region: 'Global',
    revenueImpact: 0,
    adType: []
  }
];

const AdSuitabilityPage = () => {
  const [adSuitability, setAdSuitability] = useState<AdSuitability[]>(mockAdSuitability);
  const [activeTab, setActiveTab] = useState<'suitable' | 'pending' | 'unsuitable'>('suitable');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterSafety, setFilterSafety] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date');

  const filteredAdSuitability = adSuitability.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'unsuitable' 
      ? item.status === 'unsuitable' 
      : item.status === activeTab;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesSafety = filterSafety === 'all' || item.advertiserSafety === filterSafety;
    
    return matchesSearch && matchesTab && matchesStatus && matchesCategory && matchesSafety;
  });

  const sortedAdSuitability = [...filteredAdSuitability].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    } else if (sortBy === 'views') {
      return b.views - a.views;
    } else if (sortBy === 'revenue') {
      return b.revenueImpact - a.revenueImpact;
    }
    return 0;
  });

  const suitableContent = adSuitability.filter(a => a.status === 'suitable');
  const pendingContent = adSuitability.filter(a => a.status === 'pending');
  const unsuitableContent = adSuitability.filter(a => a.status === 'unsuitable');
  const limitedContent = adSuitability.filter(a => a.status === 'limited');
  const reviewedContent = adSuitability.filter(a => a.status === 'reviewed');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'suitable': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'unsuitable': return 'bg-red-100 text-red-800';
      case 'limited': return 'bg-orange-100 text-orange-800';
      case 'reviewed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSafetyColor = (safety: string) => {
    switch (safety) {
      case 'high': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRatingColor = (rating: string) => {
    switch (rating) {
      case 'G': return 'bg-green-100 text-green-800';
      case 'PG': return 'bg-yellow-100 text-yellow-800';
      case 'PG-13': return 'bg-orange-100 text-orange-800';
      case 'R': return 'bg-red-100 text-red-800';
      case 'NC-17': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'suitable', label: 'Suitable' },
    { value: 'pending', label: 'Pending' },
    { value: 'unsuitable', label: 'Unsuitable' },
    { value: 'limited', label: 'Limited' },
    { value: 'reviewed', label: 'Reviewed' }
  ];

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'Education', label: 'Education' },
    { value: 'Technology', label: 'Technology' },
    { value: 'People & Blogs', label: 'People & Blogs' },
    { value: 'Entertainment', label: 'Entertainment' },
    { value: 'Music', label: 'Music' }
  ];

  const safetyOptions = [
    { value: 'all', label: 'All Safety Levels' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' }
  ];

  const sortOptions = [
    { value: 'date', label: 'Date' },
    { value: 'views', label: 'Views' },
    { value: 'revenue', label: 'Revenue Impact' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Ad Suitability</h1>
              <p className="text-gray-600 mt-2">Manage ad suitability for your content</p>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Settings className="h-4 w-4 mr-2" />
              Ad Settings
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Suitable</p>
                <p className="text-2xl font-bold text-gray-900">{suitableContent.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">{pendingContent.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <X className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Unsuitable</p>
                <p className="text-2xl font-bold text-gray-900">{unsuitableContent.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Revenue Impact</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${adSuitability.reduce((sum, item) => sum + item.revenueImpact, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">High Safety</p>
                <p className="text-2xl font-bold text-gray-900">
                  {adSuitability.filter(a => a.advertiserSafety === 'high').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Medium Safety</p>
                <p className="text-2xl font-bold text-gray-900">
                  {adSuitability.filter(a => a.advertiserSafety === 'medium').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <Shield className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Low Safety</p>
                <p className="text-2xl font-bold text-gray-900">
                  {adSuitability.filter(a => a.advertiserSafety === 'low').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('suitable')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'suitable'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Check className="h-4 w-4 mr-2" />
                  Suitable ({suitableContent.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'pending'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Pending ({pendingContent.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('unsuitable')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'unsuitable'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <X className="h-4 w-4 mr-2" />
                  Unsuitable ({unsuitableContent.length})
                </div>
              </button>
            </nav>
          </div>

          {/* Search and Filter Controls */}
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search content..."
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
                    {statusOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    {categoryOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={filterSafety}
                    onChange={(e) => setFilterSafety(e.target.value)}
                  >
                    {safetyOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ad Suitability List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Content
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Safety
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Views
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Revenue
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedAdSuitability.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img 
                          src={item.thumbnail} 
                          alt={item.title} 
                          className="w-16 h-9 object-cover rounded"
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{item.title}</div>
                          <div className="text-sm text-gray-500">{item.duration}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(item.status)}`}>
                        {item.status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getSafetyColor(item.advertiserSafety)}`}>
                        {item.advertiserSafety.charAt(0).toUpperCase() + item.advertiserSafety.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getRatingColor(item.contentRating)}`}>
                        {item.contentRating}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(item.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.views.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <span>${item.revenueImpact.toLocaleString()}</span>
                        <span className="ml-1 text-xs text-gray-500">
                          ({item.adType.length} ad types)
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button className="text-blue-600 hover:text-blue-900">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Empty State */}
          {sortedAdSuitability.length === 0 && (
            <div className="p-12 text-center">
              <Shield className="h-12 w-12 text-gray-400 mx-auto" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No ad suitability data found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' || filterSafety !== 'all'
                  ? 'Try adjusting your search or filter to find what you\'re looking for.'
                  : 'There are currently no ad suitability entries to display.'}
              </p>
              <div className="mt-6">
                <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                  <Settings className="h-4 w-4 mr-2" />
                  Ad Settings
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdSuitabilityPage;