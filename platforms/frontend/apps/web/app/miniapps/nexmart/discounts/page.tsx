'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, ShoppingCart, Package, Users, DollarSign, TrendingUp, TrendingDown, Eye, Heart, Star, MapPin, Edit3, Trash2, Copy, Save, AlertTriangle, Grid, List, MoreHorizontal, Calendar, User, CreditCard, Truck, CheckCircle, Clock, AlertCircle, X, Minus, PlusCircle, AlertTriangleIcon, Folder, Tag, Percent, Gift, TrendingDownIcon, TrendingUpIcon } from 'lucide-react';

interface Discount {
  id: string;
  name: string;
  description: string;
  type: 'percentage' | 'fixed_amount' | 'buy_x_get_y' | 'bundle';
  value: number;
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
}

const mockDiscounts: Discount[] = [
  {
    id: 'disc-1',
    name: 'Black Friday 30% Off',
    description: '30% discount on all electronics',
    type: 'percentage',
    value: 30,
    startDate: '2024-11-29',
    endDate: '2024-12-02',
    status: 'expired',
    applicableProducts: [],
    applicableCategories: ['Electronics'],
    usageLimit: 1000,
    usedCount: 845,
    minOrderAmount: 100,
    maxDiscount: 0,
    customerEligibility: 'all'
  },
  {
    id: 'disc-2',
    name: 'Buy 2 Get 1 Free',
    description: 'Buy 2 items, get 1 free on clothing',
    type: 'buy_x_get_y',
    value: 2,
    triggerValue: 2,
    rewardValue: 1,
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: ['Clothing'],
    usageLimit: 500,
    usedCount: 234,
    minOrderAmount: 0,
    maxDiscount: 0,
    customerEligibility: 'all'
  },
  {
    id: 'disc-3',
    name: 'New Customer 15% Off',
    description: '15% discount for new customers',
    type: 'percentage',
    value: 15,
    startDate: '2024-12-01',
    endDate: '2025-01-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: [],
    usageLimit: 0,
    usedCount: 42,
    minOrderAmount: 50,
    maxDiscount: 0,
    customerEligibility: 'new_customers'
  },
  {
    id: 'disc-4',
    name: 'Bundle Deal',
    description: '20% off when buying 3 or more items',
    type: 'bundle',
    value: 20,
    triggerValue: 3,
    startDate: '2024-12-05',
    endDate: '2024-12-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: [],
    usageLimit: 0,
    usedCount: 156,
    minOrderAmount: 0,
    maxDiscount: 0,
    customerEligibility: 'all'
  },
  {
    id: 'disc-5',
    name: 'Free Shipping',
    description: 'Free shipping on orders over $75',
    type: 'fixed_amount',
    value: 0,
    startDate: '2024-12-01',
    endDate: '2024-12-25',
    status: 'active',
    applicableProducts: [],
    applicableCategories: [],
    usageLimit: 0,
    usedCount: 287,
    minOrderAmount: 75,
    maxDiscount: 0,
    customerEligibility: 'all'
  },
  {
    id: 'disc-6',
    name: 'Loyal Customer Discount',
    description: '$20 off for loyal customers',
    type: 'fixed_amount',
    value: 20,
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: [],
    usageLimit: 100,
    usedCount: 45,
    minOrderAmount: 50,
    maxDiscount: 0,
    customerEligibility: 'loyal_customers'
  },
  {
    id: 'disc-7',
    name: 'Seasonal 25% Off',
    description: '25% discount on home items',
    type: 'percentage',
    value: 25,
    startDate: '2024-10-01',
    endDate: '2024-10-31',
    status: 'expired',
    applicableProducts: [],
    applicableCategories: ['Home & Kitchen'],
    usageLimit: 200,
    usedCount: 178,
    minOrderAmount: 0,
    maxDiscount: 0,
    customerEligibility: 'all'
  },
  {
    id: 'disc-8',
    name: 'Summer Sale',
    description: '40% off summer collection',
    type: 'percentage',
    value: 40,
    startDate: '2025-06-01',
    endDate: '2025-08-31',
    status: 'scheduled',
    applicableProducts: [],
    applicableCategories: ['Clothing'],
    usageLimit: 500,
    usedCount: 0,
    minOrderAmount: 0,
    maxDiscount: 0,
    customerEligibility: 'all'
  }
];

const DiscountsPage = () => {
  const [discounts, setDiscounts] = useState<Discount[]>(mockDiscounts);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [expandedDiscountId, setExpandedDiscountId] = useState<string | null>(null);

  const filteredDiscounts = discounts.filter(discount => {
    const matchesSearch = discount.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          discount.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || discount.status === filterStatus;
    const matchesType = filterType === 'all' || discount.type === filterType;
    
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
      case 'percentage': return 'bg-blue-100 text-blue-800';
      case 'fixed_amount': return 'bg-purple-100 text-purple-800';
      case 'buy_x_get_y': return 'bg-yellow-100 text-yellow-800';
      case 'bundle': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const toggleExpand = (discountId: string) => {
    setExpandedDiscountId(expandedDiscountId === discountId ? null : discountId);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Discounts</h1>
              <p className="text-gray-600 mt-2">Manage promotional discounts and offers</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" />
              Create Discount
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Percent className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Discounts</p>
                <p className="text-2xl font-bold text-gray-900">{discounts.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Discounts</p>
                <p className="text-2xl font-bold text-gray-900">
                  {discounts.filter(d => d.status === 'active').length}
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
                  {discounts.reduce((sum, discount) => sum + discount.usedCount, 0)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Savings</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${(discounts.reduce((sum, discount) => sum + (discount.value * 0.1), 0) / discounts.length).toFixed(2)}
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
                  placeholder="Search discounts..."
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
                  <option value="percentage">Percentage</option>
                  <option value="fixed_amount">Fixed Amount</option>
                  <option value="buy_x_get_y">Buy X Get Y</option>
                  <option value="bundle">Bundle</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Discounts List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Discount
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Value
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
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredDiscounts.map((discount) => (
                  <React.Fragment key={discount.id}>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{discount.name}</div>
                        <div className="text-sm text-gray-500">{discount.description}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeColor(discount.type)}`}>
                          {discount.type === 'percentage' ? 'Percentage' : 
                           discount.type === 'fixed_amount' ? 'Fixed Amount' : 
                           discount.type === 'buy_x_get_y' ? 'Buy X Get Y' : 
                           'Bundle'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {discount.type === 'percentage' ? `${discount.value}%` : 
                         discount.type === 'fixed_amount' ? `$${discount.value}` : 
                         discount.type === 'buy_x_get_y' ? `Buy ${discount.triggerValue} Get ${discount.rewardValue}` : 
                         `Bundle ${discount.value}%`}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{discount.usedCount}/{discount.usageLimit === 0 ? 'Unlimited' : discount.usageLimit}</div>
                        <div className="mt-1 w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full" 
                            style={{ width: discount.usageLimit === 0 ? '0%' : `${(discount.usedCount / discount.usageLimit) * 100}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>{new Date(discount.startDate).toLocaleDateString()}</div>
                        <div>to {new Date(discount.endDate).toLocaleDateString()}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(discount.status)}`}>
                          {discount.status.charAt(0).toUpperCase() + discount.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                          className="text-blue-600 hover:text-blue-900 mr-3"
                          onClick={() => toggleExpand(discount.id)}
                        >
                          {expandedDiscountId === discount.id ? 'Hide' : 'View'}
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                    {expandedDiscountId === discount.id && (
                      <tr>
                        <td colSpan={7} className="px-6 py-4 bg-gray-50">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h3 className="font-medium text-gray-900 mb-3">Discount Details</h3>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Name:</span>
                                  <span className="font-medium">{discount.name}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Type:</span>
                                  <span className="font-medium">
                                    {discount.type === 'percentage' ? 'Percentage' : 
                                     discount.type === 'fixed_amount' ? 'Fixed Amount' : 
                                     discount.type === 'buy_x_get_y' ? 'Buy X Get Y' : 
                                     'Bundle'}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Value:</span>
                                  <span className="font-medium">
                                    {discount.type === 'percentage' ? `${discount.value}%` : 
                                     discount.type === 'fixed_amount' ? `$${discount.value}` : 
                                     discount.type === 'buy_x_get_y' ? `Buy ${discount.triggerValue} Get ${discount.rewardValue}` : 
                                     `Bundle ${discount.value}%`}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Min Order Amount:</span>
                                  <span className="font-medium">${discount.minOrderAmount}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Max Discount:</span>
                                  <span className="font-medium">
                                    {discount.maxDiscount > 0 ? `$${discount.maxDiscount}` : 'None'}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Customer Eligibility:</span>
                                  <span className="font-medium">
                                    {discount.customerEligibility === 'all' ? 'All Customers' : 
                                     discount.customerEligibility === 'new_customers' ? 'New Customers' : 
                                     discount.customerEligibility === 'loyal_customers' ? 'Loyal Customers' : 
                                     'Specific Customers'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <h3 className="font-medium text-gray-900 mb-3">Usage Information</h3>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Usage Limit:</span>
                                  <span className="font-medium">{discount.usageLimit === 0 ? 'Unlimited' : discount.usageLimit}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Used Count:</span>
                                  <span className="font-medium">{discount.usedCount}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Remaining Uses:</span>
                                  <span className="font-medium">
                                    {discount.usageLimit === 0 ? 'Unlimited' : Math.max(0, discount.usageLimit - discount.usedCount)}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Start Date:</span>
                                  <span className="font-medium">{new Date(discount.startDate).toLocaleDateString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">End Date:</span>
                                  <span className="font-medium">{new Date(discount.endDate).toLocaleDateString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Status:</span>
                                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(discount.status)}`}>
                                    {discount.status}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="md:col-span-2">
                              <h3 className="font-medium text-gray-900 mb-3">Applicable Products/Categories</h3>
                              <div className="flex flex-wrap gap-2">
                                {discount.applicableCategories.length > 0 ? (
                                  discount.applicableCategories.map((cat, index) => (
                                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                                      {cat}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-gray-500 text-sm">All products and categories</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredDiscounts.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Percent className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No discounts found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterType !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first discount.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Create Discount
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscountsPage;