'use client';

import React, { useState } from 'react';
import { Clock, TrendingUp, Star, ShoppingCart, Heart, Share, Filter, Grid, List, Package, Tag, Percent, Zap } from 'lucide-react';

interface Deal {
  id: string;
  title: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  discountType: 'percentage' | 'fixed' | 'buyXGetY';
  startTime: Date;
  endTime: Date;
  category: string;
  rating: number;
  reviewCount: number;
  image: string;
  badge: 'flash' | 'daily' | 'weekly' | 'limited' | 'new';
  productCount: number;
}

const mockDeals: Deal[] = [
  {
    id: 'deal-1',
    title: 'Wireless Bluetooth Headphones',
    originalPrice: 129.99,
    discountedPrice: 79.99,
    discountPercentage: 38,
    discountType: 'percentage',
    startTime: new Date(Date.now() - 3600000), // 1 hour ago
    endTime: new Date(Date.now() + 86400000), // 24 hours from now
    category: 'Electronics',
    rating: 4.5,
    reviewCount: 128,
    image: '/api/placeholder/300/300',
    badge: 'flash',
    productCount: 1
  },
  {
    id: 'deal-2',
    title: 'Smart Watch with Health Monitoring',
    originalPrice: 199.99,
    discountedPrice: 149.99,
    discountPercentage: 25,
    discountType: 'percentage',
    startTime: new Date(Date.now() - 7200000), // 2 hours ago
    endTime: new Date(Date.now() + 172800000), // 48 hours from now
    category: 'Electronics',
    rating: 4.7,
    reviewCount: 95,
    image: '/api/placeholder/300/300',
    badge: 'daily',
    productCount: 1
  },
  {
    id: 'deal-3',
    title: 'Cotton T-Shirt Pack of 3',
    originalPrice: 49.99,
    discountedPrice: 29.99,
    discountPercentage: 40,
    discountType: 'percentage',
    startTime: new Date(Date.now() - 10800000), // 3 hours ago
    endTime: new Date(Date.now() + 259200000), // 72 hours from now
    category: 'Fashion',
    rating: 4.2,
    reviewCount: 210,
    image: '/api/placeholder/300/300',
    badge: 'weekly',
    productCount: 1
  },
  {
    id: 'deal-4',
    title: 'Automatic Coffee Maker',
    originalPrice: 89.99,
    discountedPrice: 59.99,
    discountPercentage: 33,
    discountType: 'percentage',
    startTime: new Date(Date.now() - 14400000), // 4 hours ago
    endTime: new Date(Date.now() + 129600000), // 36 hours from now
    category: 'Home & Kitchen',
    rating: 4.3,
    reviewCount: 78,
    image: '/api/placeholder/300/300',
    badge: 'limited',
    productCount: 1
  },
  {
    id: 'deal-5',
    title: 'Running Shoes for Men',
    originalPrice: 99.99,
    discountedPrice: 69.99,
    discountPercentage: 30,
    discountType: 'percentage',
    startTime: new Date(Date.now() - 18000000), // 5 hours ago
    endTime: new Date(Date.now() + 43200000), // 12 hours from now
    category: 'Sports',
    rating: 4.6,
    reviewCount: 142,
    image: '/api/placeholder/300/300',
    badge: 'flash',
    productCount: 1
  },
  {
    id: 'deal-6',
    title: 'Gaming Mouse RGB Lighting',
    originalPrice: 69.99,
    discountedPrice: 49.99,
    discountPercentage: 29,
    discountType: 'percentage',
    startTime: new Date(Date.now() - 21600000), // 6 hours ago
    endTime: new Date(Date.now() + 216000000), // 60 hours from now
    category: 'Electronics',
    rating: 4.4,
    reviewCount: 87,
    image: '/api/placeholder/300/300',
    badge: 'daily',
    productCount: 1
  },
  {
    id: 'deal-7',
    title: 'Yoga Mat Non-Slip',
    originalPrice: 39.99,
    discountedPrice: 24.99,
    discountPercentage: 38,
    discountType: 'percentage',
    startTime: new Date(Date.now() - 25200000), // 7 hours ago
    endTime: new Date(Date.now() + 345600000), // 96 hours from now
    category: 'Sports',
    rating: 4.1,
    reviewCount: 65,
    image: '/api/placeholder/300/300',
    badge: 'weekly',
    productCount: 1
  },
  {
    id: 'deal-8',
    title: 'LED Desk Lamp Adjustable',
    originalPrice: 49.99,
    discountedPrice: 29.99,
    discountPercentage: 40,
    discountType: 'percentage',
    startTime: new Date(Date.now() - 28800000), // 8 hours ago
    endTime: new Date(Date.now() + 172800000), // 48 hours from now
    category: 'Home & Kitchen',
    rating: 4.0,
    reviewCount: 52,
    image: '/api/placeholder/300/300',
    badge: 'limited',
    productCount: 1
  }
];

const DealsPage = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterType, setFilterType] = useState<'all' | 'flash' | 'daily' | 'weekly' | 'limited'>('all');
  const [sortBy, setSortBy] = useState<'discount' | 'timeLeft' | 'rating'>('discount');

  const filteredDeals = mockDeals.filter(deal => 
    filterType === 'all' || deal.badge === filterType
  );

  const sortedDeals = [...filteredDeals].sort((a, b) => {
    if (sortBy === 'discount') {
      return b.discountPercentage - a.discountPercentage;
    } else if (sortBy === 'timeLeft') {
      return (a.endTime.getTime() - Date.now()) - (b.endTime.getTime() - Date.now());
    } else if (sortBy === 'rating') {
      return b.rating - a.rating;
    }
    return 0;
  });

  const formatTimeLeft = (endTime: Date) => {
    const diff = endTime.getTime() - Date.now();
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m left`;
    }
    return `${minutes}m left`;
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'flash': return 'bg-red-600 text-white';
      case 'daily': return 'bg-orange-500 text-white';
      case 'weekly': return 'bg-yellow-500 text-gray-900';
      case 'limited': return 'bg-purple-500 text-white';
      case 'new': return 'bg-green-500 text-white';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Banner */}
      <div className="bg-red-600 text-white py-4">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Zap className="h-8 w-8 mr-3" />
              <h1 className="text-2xl font-bold">Today's Deals</h1>
            </div>
            <div className="text-lg font-medium">
              <Clock className="inline mr-2 h-5 w-5" />
              Offer ends in: 23:45:12
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Filters and Sorting */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button 
              className={`px-4 py-2 rounded-lg ${filterType === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setFilterType('all')}
            >
              All Deals
            </button>
            <button 
              className={`px-4 py-2 rounded-lg ${filterType === 'flash' ? 'bg-red-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setFilterType('flash')}
            >
              Flash Deals
            </button>
            <button 
              className={`px-4 py-2 rounded-lg ${filterType === 'daily' ? 'bg-orange-500 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setFilterType('daily')}
            >
              Daily Deals
            </button>
            <button 
              className={`px-4 py-2 rounded-lg ${filterType === 'weekly' ? 'bg-yellow-500 text-gray-900' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setFilterType('weekly')}
            >
              Weekly Deals
            </button>
            <button 
              className={`px-4 py-2 rounded-lg ${filterType === 'limited' ? 'bg-purple-500 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setFilterType('limited')}
            >
              Limited Time
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'discount' | 'timeLeft' | 'rating')}
            >
              <option value="discount">Sort by Discount</option>
              <option value="timeLeft">Sort by Time Left</option>
              <option value="rating">Sort by Rating</option>
            </select>
            
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                className={`p-2 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-5 w-5" />
              </button>
              <button
                className={`p-2 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
                onClick={() => setViewMode('list')}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Deals Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedDeals.map((deal) => (
              <div key={deal.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={deal.image} 
                    alt={deal.title} 
                    className="w-full h-48 object-contain p-4"
                  />
                  <div className="absolute top-2 left-2">
                    <span className={`px-2 py-1 text-xs font-bold rounded ${getBadgeColor(deal.badge)}`}>
                      {deal.badge.toUpperCase()} DEAL
                    </span>
                  </div>
                  <div className="absolute top-2 right-2">
                    <button className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                    -{deal.discountPercentage}% OFF
                  </div>
                </div>
                
                <div className="p-4">
                  <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">{deal.title}</h3>
                  <div className="flex items-center mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(deal.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-blue-600 ml-1">
                      ({deal.reviewCount})
                    </span>
                  </div>
                  
                  <div className="flex items-center mb-2">
                    <span className="text-lg font-bold text-gray-900">${deal.discountedPrice}</span>
                    <span className="text-sm text-gray-500 line-through ml-2">${deal.originalPrice}</span>
                    <span className="text-sm text-green-600 ml-2">Save ${deal.originalPrice - deal.discountedPrice}</span>
                  </div>
                  
                  <div className="text-xs text-red-600 font-medium mb-3">
                    {formatTimeLeft(deal.endTime)}
                  </div>
                  
                  <button className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 py-2 rounded text-sm font-medium transition-colors">
                    <div className="flex items-center justify-center">
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      Add to Cart
                    </div>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Original Price
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Discounted Price
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Discount
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time Left
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedDeals.map((deal) => (
                  <tr key={deal.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-16 w-16">
                          <img className="h-16 w-16 rounded-md object-contain p-1" src={deal.image} alt={deal.title} />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{deal.title}</div>
                          <div className="text-sm text-gray-500">{deal.category}</div>
                          <div className="mt-1">
                            <span className={`px-2 py-1 text-xs font-bold rounded ${getBadgeColor(deal.badge)}`}>
                              {deal.badge.toUpperCase()} DEAL
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className="line-through">${deal.originalPrice}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${deal.discountedPrice}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-bold">
                      -{deal.discountPercentage}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                      {formatTimeLeft(deal.endTime)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 mr-1" />
                        <span>{deal.rating} ({deal.reviewCount})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button className="text-blue-600 hover:text-blue-900 mr-3">Add to Cart</button>
                      <button className="text-gray-600 hover:text-gray-900">
                        <Heart className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Categories Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Deals by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['Electronics', 'Fashion', 'Home & Kitchen', 'Sports'].map((category) => (
              <div key={category} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="text-center">
                  <div className="bg-gray-100 rounded-lg p-4 mb-3">
                    <Package className="h-12 w-12 mx-auto text-gray-400" />
                  </div>
                  <h3 className="font-medium text-gray-900">{category}</h3>
                  <p className="text-sm text-gray-500 mt-1">{mockDeals.filter(d => d.category === category).length} deals</p>
                  <button className="mt-3 text-blue-600 text-sm font-medium">View Deals</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Percent className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Exclusive Deals</h3>
              <p className="text-sm text-gray-600">Special discounts for members</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Clock className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Limited Time</h3>
              <p className="text-sm text-gray-600">Deals available for a short time</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <TrendingUp className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Best Savings</h3>
              <p className="text-sm text-gray-600">Up to 70% off on selected items</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Zap className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Flash Sales</h3>
              <p className="text-sm text-gray-600">Quick deals with limited stock</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealsPage;