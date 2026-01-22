'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, ShoppingCart, Package, Users, DollarSign, TrendingUp, TrendingDown, Eye, Heart, Star, MapPin, Edit3, Trash2, Copy, Save, AlertTriangle, Grid, List, MoreHorizontal, Calendar, User, CreditCard, Truck, CheckCircle, Clock, AlertCircle, X, Minus, PlusCircle, AlertTriangleIcon, Folder, Tag, Percent, Gift, TrendingDownIcon, TrendingUpIcon, BarChart3, Award } from 'lucide-react';

interface Promotion {
  id: string;
  name: string;
  description: string;
  type: 'flash_sale' | 'seasonal' | 'new_product' | 'loyalty' | 'bundle' | 'free_gift';
  discountType: 'percentage' | 'fixed_amount' | 'free_shipping' | 'buy_x_get_y' | 'bundle';
  discountValue: number;
  triggerValue?: number;
  rewardValue?: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'inactive' | 'expired' | 'scheduled';
  applicableProducts: string[];
  applicableCategories: string[];
  usageLimit: number;
  usedCount: number;
  minOrderAmount: number;
  maxDiscount: number;
  customerEligibility: 'all' | 'new_customers' | 'loyal_customers' | 'specific_customers';
  bannerImage: string;
  priority: number;
}

const mockPromotions: Promotion[] = [
  {
    id: 'prom-1',
    name: 'Black Friday Flash Sale',
    description: 'Up to 50% off on selected items',
    type: 'flash_sale',
    discountType: 'percentage',
    discountValue: 50,
    startDate: '2024-11-29',
    endDate: '2024-12-02',
    status: 'expired',
    applicableProducts: [],
    applicableCategories: ['Electronics', 'Home & Kitchen'],
    usageLimit: 1000,
    usedCount: 845,
    minOrderAmount: 100,
    maxDiscount: 0,
    customerEligibility: 'all',
    bannerImage: '/api/placeholder/600/300',
    priority: 1
  },
  {
    id: 'prom-2',
    name: 'Winter Season Sale',
    description: '25% off on winter clothing',
    type: 'seasonal',
    discountType: 'percentage',
    discountValue: 25,
    startDate: '2024-12-01',
    endDate: '2025-01-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: ['Clothing'],
    usageLimit: 0,
    usedCount: 234,
    minOrderAmount: 0,
    maxDiscount: 0,
    customerEligibility: 'all',
    bannerImage: '/api/placeholder/600/300',
    priority: 2
  },
  {
    id: 'prom-3',
    name: 'New Customer Welcome',
    description: '15% off for new customers',
    type: 'new_product',
    discountType: 'percentage',
    discountValue: 15,
    startDate: '2024-12-01',
    endDate: '2025-01-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: [],
    usageLimit: 0,
    usedCount: 42,
    minOrderAmount: 50,
    maxDiscount: 0,
    customerEligibility: 'new_customers',
    bannerImage: '/api/placeholder/600/300',
    priority: 3
  },
  {
    id: 'prom-4',
    name: 'Buy 2 Get 1 Free',
    description: 'Buy 2 items, get 1 free on selected products',
    type: 'bundle',
    discountType: 'buy_x_get_y',
    discountValue: 2,
    triggerValue: 2,
    rewardValue: 1,
    startDate: '2024-12-05',
    endDate: '2024-12-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: ['Beauty & Health'],
    usageLimit: 500,
    usedCount: 156,
    minOrderAmount: 0,
    maxDiscount: 0,
    customerEligibility: 'all',
    bannerImage: '/api/placeholder/600/300',
    priority: 4
  },
  {
    id: 'prom-5',
    name: 'Free Shipping Day',
    description: 'Free shipping on all orders',
    type: 'flash_sale',
    discountType: 'free_shipping',
    discountValue: 0,
    startDate: '2024-12-10',
    endDate: '2024-12-10',
    status: 'scheduled',
    applicableProducts: [],
    applicableCategories: [],
    usageLimit: 0,
    usedCount: 0,
    minOrderAmount: 0,
    maxDiscount: 0,
    customerEligibility: 'all',
    bannerImage: '/api/placeholder/600/300',
    priority: 5
  },
  {
    id: 'prom-6',
    name: 'Loyal Customer Reward',
    description: '$20 off for loyal customers',
    type: 'loyalty',
    discountType: 'fixed_amount',
    discountValue: 20,
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: [],
    usageLimit: 100,
    usedCount: 45,
    minOrderAmount: 50,
    maxDiscount: 0,
    customerEligibility: 'loyal_customers',
    bannerImage: '/api/placeholder/600/300',
    priority: 6
  },
  {
    id: 'prom-7',
    name: 'Summer Clearance',
    description: 'Up to 40% off summer collection',
    type: 'seasonal',
    discountType: 'percentage',
    discountValue: 40,
    startDate: '2024-10-01',
    endDate: '2024-10-31',
    status: 'expired',
    applicableProducts: [],
    applicableCategories: ['Clothing'],
    usageLimit: 200,
    usedCount: 178,
    minOrderAmount: 0,
    maxDiscount: 0,
    customerEligibility: 'all',
    bannerImage: '/api/placeholder/600/300',
    priority: 7
  },
  {
    id: 'prom-8',
    name: 'Buy 3 Get 20% Off',
    description: 'Get 20% off when buying 3 or more items',
    type: 'bundle',
    discountType: 'percentage',
    discountValue: 20,
    triggerValue: 3,
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: [],
    usageLimit: 0,
    usedCount: 187,
    minOrderAmount: 0,
    maxDiscount: 0,
    customerEligibility: 'all',
    bannerImage: '/api/placeholder/600/300',
    priority: 8
  }
];

const PromotionsPage = () => {
  const [promotions, setPromotions] = useState<Promotion[]>(mockPromotions);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [expandedPromotionId, setExpandedPromotionId] = useState<string | null>(null);

  const filteredPromotions = promotions.filter(promotion => {
    const matchesSearch = promotion.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          promotion.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || promotion.status === filterStatus;
    const matchesType = filterType === 'all' || promotion.type === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'flash_sale': return 'bg-red-100 text-red-800';
      case 'seasonal': return 'bg-orange-100 text-orange-800';
      case 'new_product': return 'bg-blue-100 text-blue-800';
      case 'loyalty': return 'bg-purple-100 text-purple-800';
      case 'bundle': return 'bg-indigo-100 text-indigo-800';
      case 'free_gift': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDiscountTypeColor = (type: string) => {
    switch (type) {
      case 'percentage': return 'bg-blue-100 text-blue-800';
      case 'fixed_amount': return 'bg-purple-100 text-purple-800';
      case 'free_shipping': return 'bg-yellow-100 text-yellow-800';
      case 'buy_x_get_y': return 'bg-green-100 text-green-800';
      case 'bundle': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const toggleExpand = (promotionId: string) => {
    setExpandedPromotionId(expandedPromotionId === promotionId ? null : promotionId);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Promotions</h1>
              <p className="text-gray-600 mt-2">Manage promotional campaigns and offers</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" />
              Create Promotion
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Award className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Promotions</p>
                <p className="text-2xl font-bold text-gray-900">{promotions.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Promotions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {promotions.filter(p => p.status === 'active').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <ShoppingCart className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Uses</p>
                <p className="text-2xl font-bold text-gray-900">
                  {promotions.reduce((sum, promo) => sum + promo.usedCount, 0)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <BarChart3 className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Usage</p>
                <p className="text-2xl font-bold text-gray-900">
                  {promotions.length > 0 ? Math.round(promotions.reduce((sum, promo) => sum + promo.usedCount, 0) / promotions.length) : 0}
                </p>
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
                  placeholder="Search promotions..."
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
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="expired">Expired</option>
                  <option value="scheduled">Scheduled</option>
                </select>
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <option value="all">All Types</option>
                  <option value="flash_sale">Flash Sale</option>
                  <option value="seasonal">Seasonal</option>
                  <option value="new_product">New Product</option>
                  <option value="loyalty">Loyalty</option>
                  <option value="bundle">Bundle</option>
                  <option value="free_gift">Free Gift</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Promotions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredPromotions.map((promotion) => (
            <div key={promotion.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
              <div className="relative">
                <img 
                  src={promotion.bannerImage} 
                  alt={promotion.name} 
                  className="w-full h-40 object-cover"
                />
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(promotion.status)}`}>
                    {promotion.status.charAt(0).toUpperCase() + promotion.status.slice(1)}
                  </span>
                </div>
                <div className="absolute bottom-2 left-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${getTypeColor(promotion.type)}`}>
                    {promotion.type.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-gray-900 truncate">{promotion.name}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${getDiscountTypeColor(promotion.discountType)}`}>
                    {promotion.discountType === 'percentage' ? `${promotion.discountValue}%` : 
                     promotion.discountType === 'fixed_amount' ? `$${promotion.discountValue}` : 
                     promotion.discountType === 'free_shipping' ? 'Free Shipping' : 
                     promotion.discountType === 'buy_x_get_y' ? `Buy ${promotion.triggerValue} Get ${promotion.rewardValue}` : 
                     'Bundle'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{promotion.description}</p>
                
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    {new Date(promotion.startDate).toLocaleDateString()} - {new Date(promotion.endDate).toLocaleDateString()}
                  </div>
                  <button 
                    className="text-blue-600 hover:text-blue-900 text-sm"
                    onClick={() => toggleExpand(promotion.id)}
                  >
                    {expandedPromotionId === promotion.id ? 'Hide' : 'View'}
                  </button>
                </div>
                
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm">
                    <span className="font-medium">Uses:</span> 
                    <span className="text-gray-600"> {promotion.usedCount}/{promotion.usageLimit === 0 ? 'Unlimited' : promotion.usageLimit}</span>
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">Priority:</span> 
                    <span className="text-gray-600"> {promotion.priority}</span>
                  </div>
                </div>
                
                {expandedPromotionId === promotion.id && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Type:</span>
                        <span className="text-sm font-medium">{promotion.type.replace('_', ' ')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Discount:</span>
                        <span className="text-sm font-medium">
                          {promotion.discountType === 'percentage' ? `${promotion.discountValue}%` : 
                           promotion.discountType === 'fixed_amount' ? `$${promotion.discountValue}` : 
                           promotion.discountType === 'free_shipping' ? 'Free Shipping' : 
                           promotion.discountType === 'buy_x_get_y' ? `Buy ${promotion.triggerValue} Get ${promotion.rewardValue}` : 
                           'Bundle'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Min Order:</span>
                        <span className="text-sm font-medium">${promotion.minOrderAmount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Customer Eligibility:</span>
                        <span className="text-sm font-medium">
                          {promotion.customerEligibility === 'all' ? 'All' : 
                           promotion.customerEligibility === 'new_customers' ? 'New Customers' : 
                           promotion.customerEligibility === 'loyal_customers' ? 'Loyal Customers' : 
                           'Specific'}
                        </span>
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
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Promotions List View */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Promotion
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Discount
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Usage
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dates
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPromotions.map((promotion) => (
                  <tr key={promotion.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{promotion.name}</div>
                      <div className="text-sm text-gray-500">{promotion.description}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeColor(promotion.type)}`}>
                        {promotion.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {promotion.discountType === 'percentage' ? `${promotion.discountValue}%` : 
                       promotion.discountType === 'fixed_amount' ? `$${promotion.discountValue}` : 
                       promotion.discountType === 'free_shipping' ? 'Free Shipping' : 
                       promotion.discountType === 'buy_x_get_y' ? `Buy ${promotion.triggerValue} Get ${promotion.rewardValue}` : 
                       'Bundle'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{promotion.usedCount}/{promotion.usageLimit === 0 ? 'Unlimited' : promotion.usageLimit}</div>
                      <div className="mt-1 w-full bg-gray-200 rounded-full h-1.5">
                        <div 
                          className="bg-blue-600 h-1.5 rounded-full" 
                          style={{ width: promotion.usageLimit === 0 ? '0%' : `${(promotion.usedCount / promotion.usageLimit) * 100}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>{new Date(promotion.startDate).toLocaleDateString()}</div>
                      <div>to {new Date(promotion.endDate).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(promotion.status)}`}>
                        {promotion.status.charAt(0).toUpperCase() + promotion.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {promotion.priority}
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

        {/* Empty State */}
        {filteredPromotions.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Award className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No promotions found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterType !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first promotion.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Create Promotion
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PromotionsPage;