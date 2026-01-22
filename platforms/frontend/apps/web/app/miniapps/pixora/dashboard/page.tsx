'use client';

import React, { useState } from 'react';
import { Camera, Image, Video, Users, DollarSign, TrendingUp, TrendingDown, Eye, Heart, Star, MapPin, Filter, Search, Bell, Settings, Menu, Grid, BarChart3, PieChart, LineChart, Calendar, User, CreditCard, Truck, CheckCircle, Clock, AlertCircle, X, MoreHorizontal, Download, Share2, Upload, Folder, Tag, Percent, Gift, Award, BarChart2, Activity, Zap, Palette, Layers, Scissors, RotateCcw, Move, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';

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
}

interface Order {
  id: string;
  customer: string;
  date: string;
  amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
}

interface Customer {
  id: string;
  name: string;
  email: string;
  location: string;
  orders: number;
  totalSpent: number;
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
    resolution: '4000x3000' 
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
    resolution: '4000x2250' 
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
    resolution: '4000x2667' 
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
    resolution: '4000x2667' 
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
    resolution: '3000x3000' 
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
    resolution: '4000x4000' 
  },
];

const mockOrders: Order[] = [
  { id: 'ORD-001', customer: 'John Smith', date: '2024-12-15', amount: 24.97, status: 'delivered' },
  { id: 'ORD-002', customer: 'Emily Johnson', date: '2024-12-14', amount: 19.99, status: 'shipped' },
  { id: 'ORD-003', customer: 'Michael Brown', date: '2024-12-14', amount: 39.99, status: 'processing' },
  { id: 'ORD-004', customer: 'Sarah Davis', date: '2024-12-13', amount: 14.99, status: 'delivered' },
  { id: 'ORD-005', customer: 'David Wilson', date: '2024-12-12', amount: 29.98, status: 'pending' },
];

const mockCustomers: Customer[] = [
  { id: 'CUST-001', name: 'John Smith', email: 'john@example.com', location: 'New York', orders: 12, totalSpent: 245.50 },
  { id: 'CUST-002', name: 'Emily Johnson', email: 'emily@example.com', location: 'Los Angeles', orders: 8, totalSpent: 176.25 },
  { id: 'CUST-003', name: 'Michael Brown', email: 'michael@example.com', location: 'Chicago', orders: 15, totalSpent: 315.75 },
  { id: 'CUST-004', name: 'Sarah Davis', email: 'sarah@example.com', location: 'Houston', orders: 5, totalSpent: 123.80 },
  { id: 'CUST-005', name: 'David Wilson', email: 'david@example.com', location: 'Phoenix', orders: 22, totalSpent: 456.90 },
];

const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('7d');

  const totalPhotos = mockPhotos.length;
  const totalViews = mockPhotos.reduce((sum, photo) => sum + photo.views, 0);
  const totalLikes = mockPhotos.reduce((sum, photo) => sum + photo.likes, 0);
  const totalDownloads = mockPhotos.reduce((sum, photo) => sum + photo.downloads, 0);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Pixora Dashboard</h1>
              <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your photos today.</p>
            </div>
            <div className="flex gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search photos..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <Bell className="h-5 w-5 text-gray-600" />
              </button>
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <Settings className="h-5 w-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Image className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Photos</p>
                <p className="text-2xl font-bold text-gray-900">{totalPhotos}</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  12.5% from last month
                </p>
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
                <p className="text-2xl font-bold text-gray-900">{totalViews.toLocaleString()}</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  8.3% from last month
                </p>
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
                <p className="text-2xl font-bold text-gray-900">{totalLikes}</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  15.2% from last month
                </p>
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
                <p className="text-2xl font-bold text-gray-900">{totalDownloads}</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  22.1% from last month
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {['overview', 'photos', 'orders', 'customers'].map((tab) => (
                <button
                  key={tab}
                  className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">Photo Performance</h2>
                  <select 
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                  >
                    <option value="7d">Last 7 days</option>
                    <option value="15d">Last 15 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                  </select>
                </div>
                
                <div className="h-80 bg-gray-100 rounded-lg flex items-center justify-center mb-8">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">Photo performance chart visualization</p>
                    <p className="text-sm text-gray-400">This would display your photo engagement data over time</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-100 rounded-lg p-6">
                    <h3 className="font-medium text-gray-900 mb-4">Top Performing Photos</h3>
                    <div className="space-y-4">
                      {mockPhotos.slice(0, 3).map((photo) => (
                        <div key={photo.id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{photo.title}</p>
                            <p className="text-sm text-gray-500">{photo.category}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{photo.views} views</p>
                            <p className="text-sm text-gray-500">{photo.likes} likes</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-gray-100 rounded-lg p-6">
                    <h3 className="font-medium text-gray-900 mb-4">Recent Orders</h3>
                    <div className="space-y-4">
                      {mockOrders.slice(0, 3).map((order) => (
                        <div key={order.id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">#{order.id}</p>
                            <p className="text-sm text-gray-500">{order.customer}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">${order.amount}</p>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                              order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                              order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                              order.status === 'pending' ? 'bg-gray-100 text-gray-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'photos' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">Photos</h2>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <Upload className="h-4 w-4 inline mr-2" />
                    Upload Photo
                  </button>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {mockPhotos.map((photo) => (
                    <div key={photo.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                      <div className="relative">
                        <div className="bg-gray-200 border-2 border-dashed rounded-t-lg w-full h-48" />
                        <div className="absolute top-2 right-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            photo.status === 'published' ? 'bg-green-100 text-green-800' :
                            photo.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                            photo.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {photo.status}
                          </span>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-gray-900 truncate">{photo.title}</h3>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{photo.description}</p>
                        
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-sm text-gray-500">{photo.category}</span>
                          <span className="text-sm text-gray-500">{photo.resolution}</span>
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
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {activeTab === 'orders' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">Orders</h2>
                  <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Filter className="h-4 w-4" />
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Order ID
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Customer
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {mockOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            #{order.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {order.customer}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(order.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ${order.amount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                              order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                              order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                              order.status === 'pending' ? 'bg-gray-100 text-gray-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {activeTab === 'customers' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">Customers</h2>
                  <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Filter className="h-4 w-4" />
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Customer
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Location
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Orders
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Spent
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {mockCustomers.map((customer) => (
                        <tr key={customer.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {customer.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 mr-1" />
                              {customer.location}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {customer.orders}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ${customer.totalSpent}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;