'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, ShoppingCart, Package, Users, DollarSign, TrendingUp, TrendingDown, Eye, Heart, Star, MapPin, Edit3, Trash2, Copy, Save, AlertTriangle, Grid, List, MoreHorizontal, Calendar, User, CreditCard, Truck, CheckCircle, Clock, AlertCircle, X, Minus, PlusCircle, AlertTriangleIcon, Folder, Tag, Percent, Gift } from 'lucide-react';

interface Coupon {
  id: string;
  code: string;
  name: string;
  description: string;
  type: 'percentage' | 'fixed_amount' | 'free_shipping';
  value: number;
  minOrderAmount: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'inactive' | 'expired';
  applicableProducts: string[];
  applicableCategories: string[];
}

const mockCoupons: Coupon[] = [
  {
    id: 'cpn-1',
    code: 'SAVE10',
    name: '10% Off',
    description: '10% discount on all orders',
    type: 'percentage',
    value: 10,
    minOrderAmount: 50,
    maxDiscount: 0,
    usageLimit: 100,
    usedCount: 45,
    startDate: '2024-12-01',
    endDate: '2025-01-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: []
  },
  {
    id: 'cpn-2',
    code: 'FREESHIP',
    name: 'Free Shipping',
    description: 'Free shipping on orders over $50',
    type: 'free_shipping',
    value: 0,
    minOrderAmount: 50,
    maxDiscount: 0,
    usageLimit: 50,
    usedCount: 23,
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: []
  },
  {
    id: 'cpn-3',
    code: 'SAVE20',
    name: '20% Off Electronics',
    description: '20% discount on electronics',
    type: 'percentage',
    value: 20,
    minOrderAmount: 0,
    maxDiscount: 0,
    usageLimit: 25,
    usedCount: 18,
    startDate: '2024-12-05',
    endDate: '2024-12-25',
    status: 'active',
    applicableProducts: [],
    applicableCategories: ['Electronics']
  },
  {
    id: 'cpn-4',
    code: 'NEWCUSTOMER',
    name: 'New Customer Discount',
    description: '$15 off first order',
    type: 'fixed_amount',
    value: 15,
    minOrderAmount: 30,
    maxDiscount: 0,
    usageLimit: 1,
    usedCount: 0,
    startDate: '2024-12-10',
    endDate: '2025-01-10',
    status: 'active',
    applicableProducts: [],
    applicableCategories: []
  },
  {
    id: 'cpn-5',
    code: 'HOLIDAY25',
    name: 'Holiday 25% Off',
    description: '25% discount on all orders',
    type: 'percentage',
    value: 25,
    minOrderAmount: 75,
    maxDiscount: 50,
    usageLimit: 200,
    usedCount: 87,
    startDate: '2024-11-01',
    endDate: '2024-11-30',
    status: 'expired',
    applicableProducts: [],
    applicableCategories: []
  },
  {
    id: 'cpn-6',
    code: 'SAVE5',
    name: '5% Off',
    description: '5% discount on all orders',
    type: 'percentage',
    value: 5,
    minOrderAmount: 25,
    maxDiscount: 0,
    usageLimit: 0,
    usedCount: 120,
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: []
  },
  {
    id: 'cpn-7',
    code: 'WELCOME',
    name: 'Welcome Discount',
    description: '$10 off first purchase',
    type: 'fixed_amount',
    value: 10,
    minOrderAmount: 0,
    maxDiscount: 0,
    usageLimit: 1000,
    usedCount: 650,
    startDate: '2024-01-01',
    endDate: '2025-12-31',
    status: 'active',
    applicableProducts: [],
    applicableCategories: []
  },
  {
    id: 'cpn-8',
    code: 'SEASONAL',
    name: 'Seasonal Sale',
    description: '15% off all clothing',
    type: 'percentage',
    value: 15,
    minOrderAmount: 0,
    maxDiscount: 0,
    usageLimit: 50,
    usedCount: 42,
    startDate: '2024-10-01',
    endDate: '2024-10-31',
    status: 'expired',
    applicableProducts: [],
    applicableCategories: ['Clothing']
  }
];

const CouponsPage = () => {
  const [coupons, setCoupons] = useState<Coupon[]>(mockCoupons);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [expandedCouponId, setExpandedCouponId] = useState<string | null>(null);

  const filteredCoupons = coupons.filter(coupon => {
    const matchesSearch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          coupon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          coupon.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || coupon.status === filterStatus;
    const matchesType = filterType === 'all' || coupon.type === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'expired': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'percentage': return 'bg-blue-100 text-blue-800';
      case 'fixed_amount': return 'bg-purple-100 text-purple-800';
      case 'free_shipping': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const toggleExpand = (couponId: string) => {
    setExpandedCouponId(expandedCouponId === couponId ? null : couponId);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Coupons</h1>
              <p className="text-gray-600 mt-2">Manage discount codes and promotions</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" />
              Create Coupon
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Gift className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Coupons</p>
                <p className="text-2xl font-bold text-gray-900">{coupons.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Percent className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Coupons</p>
                <p className="text-2xl font-bold text-gray-900">
                  {coupons.filter(c => c.status === 'active').length}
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
                  {coupons.reduce((sum, coupon) => sum + coupon.usedCount, 0)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Usage</p>
                <p className="text-2xl font-bold text-gray-900">
                  {coupons.length > 0 ? Math.round(coupons.reduce((sum, coupon) => sum + coupon.usedCount, 0) / coupons.length) : 0}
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
                  placeholder="Search coupons..."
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
                </select>
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <option value="all">All Types</option>
                  <option value="percentage">Percentage</option>
                  <option value="fixed_amount">Fixed Amount</option>
                  <option value="free_shipping">Free Shipping</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Coupons List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Coupon
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Code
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
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCoupons.map((coupon) => (
                  <React.Fragment key={coupon.id}>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{coupon.name}</div>
                        <div className="text-sm text-gray-500">{coupon.description}</div>
                        <div className="text-xs text-gray-400 mt-1">
                          {new Date(coupon.startDate).toLocaleDateString()} - {new Date(coupon.endDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{coupon.code}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeColor(coupon.type)}`}>
                          {coupon.type === 'percentage' ? 'Percentage' : 
                           coupon.type === 'fixed_amount' ? 'Fixed Amount' : 
                           'Free Shipping'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {coupon.type === 'percentage' ? `${coupon.value}%` : 
                         coupon.type === 'fixed_amount' ? `$${coupon.value}` : 
                         'Free Shipping'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{coupon.usedCount}/{coupon.usageLimit === 0 ? 'Unlimited' : coupon.usageLimit}</div>
                        <div className="mt-1 w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full" 
                            style={{ width: coupon.usageLimit === 0 ? '0%' : `${(coupon.usedCount / coupon.usageLimit) * 100}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(coupon.status)}`}>
                          {coupon.status.charAt(0).toUpperCase() + coupon.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                          className="text-blue-600 hover:text-blue-900 mr-3"
                          onClick={() => toggleExpand(coupon.id)}
                        >
                          {expandedCouponId === coupon.id ? 'Hide' : 'View'}
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                    {expandedCouponId === coupon.id && (
                      <tr>
                        <td colSpan={7} className="px-6 py-4 bg-gray-50">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h3 className="font-medium text-gray-900 mb-3">Coupon Details</h3>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Name:</span>
                                  <span className="font-medium">{coupon.name}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Code:</span>
                                  <span className="font-medium">{coupon.code}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Type:</span>
                                  <span className="font-medium">
                                    {coupon.type === 'percentage' ? 'Percentage' : 
                                     coupon.type === 'fixed_amount' ? 'Fixed Amount' : 
                                     'Free Shipping'}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Value:</span>
                                  <span className="font-medium">
                                    {coupon.type === 'percentage' ? `${coupon.value}%` : 
                                     coupon.type === 'fixed_amount' ? `$${coupon.value}` : 
                                     'Free Shipping'}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Min Order Amount:</span>
                                  <span className="font-medium">${coupon.minOrderAmount}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Max Discount:</span>
                                  <span className="font-medium">
                                    {coupon.maxDiscount > 0 ? `$${coupon.maxDiscount}` : 'None'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <h3 className="font-medium text-gray-900 mb-3">Usage Information</h3>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Usage Limit:</span>
                                  <span className="font-medium">{coupon.usageLimit === 0 ? 'Unlimited' : coupon.usageLimit}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Used Count:</span>
                                  <span className="font-medium">{coupon.usedCount}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Remaining Uses:</span>
                                  <span className="font-medium">
                                    {coupon.usageLimit === 0 ? 'Unlimited' : Math.max(0, coupon.usageLimit - coupon.usedCount)}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Start Date:</span>
                                  <span className="font-medium">{new Date(coupon.startDate).toLocaleDateString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">End Date:</span>
                                  <span className="font-medium">{new Date(coupon.endDate).toLocaleDateString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Status:</span>
                                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(coupon.status)}`}>
                                    {coupon.status}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="md:col-span-2">
                              <h3 className="font-medium text-gray-900 mb-3">Applicable Products/Categories</h3>
                              <div className="flex flex-wrap gap-2">
                                {coupon.applicableCategories.length > 0 ? (
                                  coupon.applicableCategories.map((cat, index) => (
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
        {filteredCoupons.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Gift className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No coupons found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterType !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first coupon.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Create Coupon
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CouponsPage;