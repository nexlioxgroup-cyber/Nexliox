'use client';

import React, { useState } from 'react';
import { Search, Filter, DollarSign, TrendingUp, TrendingDown, BarChart3, Users, Calendar, Check, X, AlertTriangle, Clock, Eye, MoreHorizontal, Download, Upload, Settings, Shield, Star, Award } from 'lucide-react';

interface MonetizationStatus {
  id: string;
  channelName: string;
  channelId: string;
  status: 'active' | 'pending' | 'suspended' | 'ineligible' | 'review' | 'terminated';
  joinDate: string;
  subscribers: number;
  videoViews: number;
  revenue: number;
  currency: string;
  paymentStatus: 'paid' | 'pending' | 'processing' | 'failed';
  lastPaymentDate: string;
  nextPaymentDate: string;
  adRevenue: number;
  subscriptionRevenue: number;
  merchandiseRevenue: number;
  eligibilityDate?: string;
  reason?: string;
  region: string;
  contentRating: number;
}

const mockStatus: MonetizationStatus[] = [
  {
    id: 'ms1',
    channelName: 'VisionDesk Channel',
    channelId: 'UC123456789',
    status: 'active',
    joinDate: '2023-06-15',
    subscribers: 125000,
    videoViews: 25000000,
    revenue: 15250,
    currency: 'USD',
    paymentStatus: 'paid',
    lastPaymentDate: '2024-11-28',
    nextPaymentDate: '2024-12-28',
    adRevenue: 12000,
    subscriptionRevenue: 3000,
    merchandiseRevenue: 250,
    region: 'Global',
    contentRating: 4.7
  },
  {
    id: 'ms2',
    channelName: 'Tech Reviews',
    channelId: 'UC987654321',
    status: 'pending',
    joinDate: '2024-01-20',
    subscribers: 85000,
    videoViews: 12000000,
    revenue: 0,
    currency: 'USD',
    paymentStatus: 'pending',
    lastPaymentDate: '2024-11-15',
    nextPaymentDate: '2024-12-15',
    adRevenue: 0,
    subscriptionRevenue: 0,
    merchandiseRevenue: 0,
    eligibilityDate: '2024-12-20',
    reason: 'Awaiting review',
    region: 'US, CA',
    contentRating: 4.2
  },
  {
    id: 'ms3',
    channelName: 'Cooking with Sarah',
    channelId: 'UC567891234',
    status: 'suspended',
    joinDate: '2023-03-10',
    subscribers: 210000,
    videoViews: 45000000,
    revenue: 8750,
    currency: 'USD',
    paymentStatus: 'processing',
    lastPaymentDate: '2024-11-20',
    nextPaymentDate: '2024-12-20',
    adRevenue: 7500,
    subscriptionRevenue: 1200,
    merchandiseRevenue: 50,
    reason: 'Policy violation',
    region: 'Global',
    contentRating: 4.5
  },
  {
    id: 'ms4',
    channelName: 'Gaming Highlights',
    channelId: 'UC432198765',
    status: 'ineligible',
    joinDate: '2024-05-05',
    subscribers: 45000,
    videoViews: 3500000,
    revenue: 0,
    currency: 'USD',
    paymentStatus: 'pending',
    lastPaymentDate: '2024-11-10',
    nextPaymentDate: '2024-12-10',
    adRevenue: 0,
    subscriptionRevenue: 0,
    merchandiseRevenue: 0,
    reason: 'Below eligibility requirements',
    region: 'Global',
    contentRating: 3.8
  },
  {
    id: 'ms5',
    channelName: 'Educational Content',
    channelId: 'UC112233445',
    status: 'review',
    joinDate: '2024-02-18',
    subscribers: 95000,
    videoViews: 18000000,
    revenue: 0,
    currency: 'USD',
    paymentStatus: 'pending',
    lastPaymentDate: '2024-11-25',
    nextPaymentDate: '2024-12-25',
    adRevenue: 0,
    subscriptionRevenue: 0,
    merchandiseRevenue: 0,
    eligibilityDate: '2024-12-15',
    reason: 'Under review',
    region: 'US, GB, CA',
    contentRating: 4.6
  },
  {
    id: 'ms6',
    channelName: 'Music Channel',
    channelId: 'UC554433221',
    status: 'active',
    joinDate: '2023-09-12',
    subscribers: 520000,
    videoViews: 125000000,
    revenue: 42750,
    currency: 'USD',
    paymentStatus: 'paid',
    lastPaymentDate: '2024-11-30',
    nextPaymentDate: '2024-12-30',
    adRevenue: 35000,
    subscriptionRevenue: 7000,
    merchandiseRevenue: 750,
    region: 'Global',
    contentRating: 4.8
  },
  {
    id: 'ms7',
    channelName: 'Travel Vlogs',
    channelId: 'UC998877665',
    status: 'terminated',
    joinDate: '2022-11-05',
    subscribers: 75000,
    videoViews: 8500000,
    revenue: 3200,
    currency: 'USD',
    paymentStatus: 'failed',
    lastPaymentDate: '2024-10-15',
    nextPaymentDate: '2024-11-15',
    adRevenue: 2800,
    subscriptionRevenue: 400,
    merchandiseRevenue: 0,
    reason: 'Multiple violations',
    region: 'Global',
    contentRating: 3.5
  },
  {
    id: 'ms8',
    channelName: 'DIY Projects',
    channelId: 'UC332211009',
    status: 'active',
    joinDate: '2024-01-30',
    subscribers: 180000,
    videoViews: 28000000,
    revenue: 21500,
    currency: 'USD',
    paymentStatus: 'paid',
    lastPaymentDate: '2024-11-22',
    nextPaymentDate: '2024-12-22',
    adRevenue: 18000,
    subscriptionRevenue: 3200,
    merchandiseRevenue: 300,
    region: 'Global',
    contentRating: 4.4
  }
];

const MonetizationStatusPage = () => {
  const [status, setStatus] = useState<MonetizationStatus[]>(mockStatus);
  const [activeTab, setActiveTab] = useState<'active' | 'pending' | 'suspended'>('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterRegion, setFilterRegion] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('revenue');

  const filteredStatus = status.filter(item => {
    const matchesSearch = item.channelName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.channelId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'suspended' 
      ? item.status === 'suspended' 
      : item.status === activeTab;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesRegion = filterRegion === 'all' || item.region.includes(filterRegion);
    
    return matchesSearch && matchesTab && matchesStatus && matchesRegion;
  });

  const sortedStatus = [...filteredStatus].sort((a, b) => {
    if (sortBy === 'revenue') {
      return b.revenue - a.revenue;
    } else if (sortBy === 'subscribers') {
      return b.subscribers - a.subscribers;
    } else if (sortBy === 'views') {
      return b.videoViews - a.videoViews;
    } else if (sortBy === 'rating') {
      return b.contentRating - a.contentRating;
    }
    return 0;
  });

  const activeChannels = status.filter(s => s.status === 'active');
  const pendingChannels = status.filter(s => s.status === 'pending');
  const suspendedChannels = status.filter(s => s.status === 'suspended');
  const eligibleChannels = status.filter(s => ['active', 'pending', 'review'].includes(s.status));
  const ineligibleChannels = status.filter(s => ['suspended', 'ineligible', 'terminated'].includes(s.status));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      case 'ineligible': return 'bg-orange-100 text-orange-800';
      case 'review': return 'bg-blue-100 text-blue-800';
      case 'terminated': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'pending', label: 'Pending' },
    { value: 'suspended', label: 'Suspended' },
    { value: 'ineligible', label: 'Ineligible' },
    { value: 'review', label: 'Under Review' },
    { value: 'terminated', label: 'Terminated' }
  ];

  const regionOptions = [
    { value: 'all', label: 'All Regions' },
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'Global', label: 'Global' }
  ];

  const sortOptions = [
    { value: 'revenue', label: 'Revenue' },
    { value: 'subscribers', label: 'Subscribers' },
    { value: 'views', label: 'Views' },
    { value: 'rating', label: 'Content Rating' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Monetization Status</h1>
              <p className="text-gray-600 mt-2">Track monetization status across your channels</p>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Settings className="h-4 w-4 mr-2" />
              Monetization Settings
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Channels</p>
                <p className="text-2xl font-bold text-gray-900">{activeChannels.length}</p>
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
                <p className="text-2xl font-bold text-gray-900">{pendingChannels.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Eligible</p>
                <p className="text-2xl font-bold text-gray-900">{eligibleChannels.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Channels</p>
                <p className="text-2xl font-bold text-gray-900">{status.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">${status.reduce((sum, item) => sum + item.revenue, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-indigo-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Content Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(status.reduce((sum, item) => sum + item.contentRating, 0) / status.length).toFixed(1)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-teal-100 rounded-lg">
                <Award className="h-6 w-6 text-teal-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Subscribers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {status.reduce((sum, item) => sum + item.subscribers, 0).toLocaleString()}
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
                onClick={() => setActiveTab('active')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'active'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Check className="h-4 w-4 mr-2" />
                  Active ({activeChannels.length})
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
                  Pending ({pendingChannels.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('suspended')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'suspended'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <X className="h-4 w-4 mr-2" />
                  Suspended ({suspendedChannels.length})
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
                    placeholder="Search channels..."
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
                    value={filterRegion}
                    onChange={(e) => setFilterRegion(e.target.value)}
                  >
                    {regionOptions.map(option => (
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

        {/* Status List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Channel
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Revenue
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subscribers
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Views
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Payment Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedStatus.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-800 font-medium">
                              {item.channelName.charAt(0)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{item.channelName}</div>
                          <div className="text-sm text-gray-500">{item.channelId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(item.status)}`}>
                        {item.status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 text-green-600 mr-1" />
                        <span>${item.revenue.toLocaleString()}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Ad: ${item.adRevenue} | Sub: ${item.subscriptionRevenue}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.subscribers.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.videoViews.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 mr-1" />
                        <span className="text-sm">{item.contentRating.toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getPaymentStatusColor(item.paymentStatus)}`}>
                        {item.paymentStatus.charAt(0).toUpperCase() + item.paymentStatus.slice(1)}
                      </span>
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
          {sortedStatus.length === 0 && (
            <div className="p-12 text-center">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No monetization status found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterStatus !== 'all' || filterRegion !== 'all'
                  ? 'Try adjusting your search or filter to find what you\'re looking for.'
                  : 'There are currently no monetization status entries to display.'}
              </p>
              <div className="mt-6">
                <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                  <Settings className="h-4 w-4 mr-2" />
                  Monetization Settings
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MonetizationStatusPage;