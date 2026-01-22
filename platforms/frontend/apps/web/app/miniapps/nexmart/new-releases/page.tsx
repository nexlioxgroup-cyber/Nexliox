'use client';

import React, { useState } from 'react';
import { Calendar, TrendingUp, Star, ShoppingCart, Heart, Share, Filter, Grid, List, Package, Clock, Sparkles, Award } from 'lucide-react';

interface NewRelease {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  rating: number;
  reviewCount: number;
  releaseDate: Date;
  isNew: boolean;
  image: string;
  badge: 'new' | 'trending' | 'best-seller' | 'limited';
  inStock: boolean;
  stockCount: number;
}

const mockNewReleases: NewRelease[] = [
  {
    id: 'new-1',
    name: 'Wireless Noise Cancelling Headphones Pro',
    description: 'Premium wireless headphones with active noise cancellation and 40-hour battery life',
    price: 199.99,
    originalPrice: 249.99,
    category: 'Electronics',
    rating: 4.8,
    reviewCount: 124,
    releaseDate: new Date(Date.now() - 86400000 * 3), // 3 days ago
    isNew: true,
    image: '/api/placeholder/300/300',
    badge: 'new',
    inStock: true,
    stockCount: 250
  },
  {
    id: 'new-2',
    name: 'Smart Fitness Watch Series 5',
    description: 'Advanced health monitoring with ECG, blood oxygen, and sleep tracking',
    price: 299.99,
    category: 'Electronics',
    rating: 4.7,
    reviewCount: 89,
    releaseDate: new Date(Date.now() - 86400000 * 5), // 5 days ago
    isNew: true,
    image: '/api/placeholder/300/300',
    badge: 'trending',
    inStock: true,
    stockCount: 180
  },
  {
    id: 'new-3',
    name: 'Organic Cotton Bedding Set Queen',
    description: 'Luxurious 100% organic cotton 4-piece bedding set with sateen weave',
    price: 129.99,
    originalPrice: 159.99,
    category: 'Home & Kitchen',
    rating: 4.6,
    reviewCount: 76,
    releaseDate: new Date(Date.now() - 86400000 * 7), // 7 days ago
    isNew: true,
    image: '/api/placeholder/300/300',
    badge: 'new',
    inStock: true,
    stockCount: 95
  },
  {
    id: 'new-4',
    name: 'Protein Powder - Vanilla Bean',
    description: 'Plant-based protein with 25g protein per serving, low sugar',
    price: 39.99,
    category: 'Health & Nutrition',
    rating: 4.5,
    reviewCount: 203,
    releaseDate: new Date(Date.now() - 86400000 * 2), // 2 days ago
    isNew: true,
    image: '/api/placeholder/300/300',
    badge: 'new',
    inStock: true,
    stockCount: 420
  },
  {
    id: 'new-5',
    name: 'Wireless Charging Pad Fast',
    description: 'Qi-certified fast wireless charger for smartphones and earbuds',
    price: 29.99,
    originalPrice: 39.99,
    category: 'Electronics',
    rating: 4.4,
    reviewCount: 156,
    releaseDate: new Date(Date.now() - 86400000 * 10), // 10 days ago
    isNew: true,
    image: '/api/placeholder/300/300',
    badge: 'best-seller',
    inStock: true,
    stockCount: 680
  },
  {
    id: 'new-6',
    name: 'Yoga Mat with Alignment Guide',
    description: '5mm thick eco-friendly yoga mat with printed alignment markers',
    price: 49.99,
    category: 'Sports & Fitness',
    rating: 4.7,
    reviewCount: 92,
    releaseDate: new Date(Date.now() - 86400000 * 4), // 4 days ago
    isNew: true,
    image: '/api/placeholder/300/300',
    badge: 'trending',
    inStock: true,
    stockCount: 320
  },
  {
    id: 'new-7',
    name: 'Stainless Steel Cookware Set 10-Piece',
    description: 'Professional-grade cookware set with even heat distribution',
    price: 199.99,
    originalPrice: 299.99,
    category: 'Home & Kitchen',
    rating: 4.9,
    reviewCount: 67,
    releaseDate: new Date(Date.now() - 86400000 * 8), // 8 days ago
    isNew: true,
    image: '/api/placeholder/300/300',
    badge: 'new',
    inStock: false,
    stockCount: 0
  },
  {
    id: 'new-8',
    name: 'Bluetooth Portable Speaker Waterproof',
    description: 'IPX7 waterproof portable speaker with 20-hour battery life',
    price: 79.99,
    category: 'Electronics',
    rating: 4.6,
    reviewCount: 143,
    releaseDate: new Date(Date.now() - 86400000 * 1), // 1 day ago
    isNew: true,
    image: '/api/placeholder/300/300',
    badge: 'new',
    inStock: true,
    stockCount: 150
  }
];

const NewReleasesPage = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'rating' | 'price'>('newest');
  const [timeFilter, setTimeFilter] = useState<'week' | 'month' | 'all'>('week');

  const categories = Array.from(new Set(mockNewReleases.map(item => item.category)));

  const filteredReleases = mockNewReleases.filter(release => {
    const matchesCategory = filterCategory === 'all' || release.category === filterCategory;
    
    let matchesTime = true;
    if (timeFilter === 'week') {
      matchesTime = new Date().getTime() - release.releaseDate.getTime() <= 7 * 24 * 60 * 60 * 1000;
    } else if (timeFilter === 'month') {
      matchesTime = new Date().getTime() - release.releaseDate.getTime() <= 30 * 24 * 60 * 60 * 1000;
    }
    
    return matchesCategory && matchesTime;
  });

  const sortedReleases = [...filteredReleases].sort((a, b) => {
    if (sortBy === 'newest') {
      return b.releaseDate.getTime() - a.releaseDate.getTime();
    } else if (sortBy === 'rating') {
      return b.rating - a.rating;
    } else if (sortBy === 'price') {
      return a.price - b.price;
    }
    return 0;
  });

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'new': return 'bg-green-100 text-green-800';
      case 'trending': return 'bg-orange-100 text-orange-800';
      case 'best-seller': return 'bg-blue-100 text-blue-800';
      case 'limited': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Banner */}
      <div className="bg-blue-600 text-white py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center">
            <Sparkles className="h-10 w-10 mr-4" />
            <div>
              <h1 className="text-3xl font-bold">New Releases</h1>
              <p className="text-blue-100 mt-1">Discover the latest products added to our marketplace</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Filters and Sorting */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button 
              className={`px-4 py-2 rounded-lg ${timeFilter === 'week' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setTimeFilter('week')}
            >
              Last 7 Days
            </button>
            <button 
              className={`px-4 py-2 rounded-lg ${timeFilter === 'month' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setTimeFilter('month')}
            >
              Last 30 Days
            </button>
            <button 
              className={`px-4 py-2 rounded-lg ${timeFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setTimeFilter('all')}
            >
              All New
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2 items-center">
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'rating' | 'price')}
            >
              <option value="newest">Newest First</option>
              <option value="rating">Top Rated</option>
              <option value="price">Price: Low to High</option>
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

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">New Products</p>
                <p className="text-2xl font-bold text-gray-900">{mockNewReleases.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Week</p>
                <p className="text-2xl font-bold text-gray-900">
                  {mockNewReleases.filter(r => new Date().getTime() - r.releaseDate.getTime() <= 7 * 24 * 60 * 60 * 1000).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Star className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(mockNewReleases.reduce((sum, r) => sum + r.rating, 0) / mockNewReleases.length).toFixed(1)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Calendar className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Days</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(mockNewReleases.reduce((sum, r) => sum + ((new Date().getTime() - r.releaseDate.getTime()) / (24 * 60 * 60 * 1000)), 0) / mockNewReleases.length)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* New Releases Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedReleases.map((release) => (
              <div key={release.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={release.image} 
                    alt={release.name} 
                    className="w-full h-48 object-contain p-4"
                  />
                  <div className="absolute top-2 left-2">
                    <span className={`px-2 py-1 text-xs font-bold rounded ${getBadgeColor(release.badge)}`}>
                      {release.badge.toUpperCase()}
                    </span>
                  </div>
                  <div className="absolute top-2 right-2">
                    <button className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                  {!release.inStock && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <span className="text-white font-bold bg-red-600 px-4 py-2 rounded">OUT OF STOCK</span>
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-medium text-gray-900 text-sm line-clamp-2">{release.name}</h3>
                    <span className="text-xs text-gray-500">{formatDate(release.releaseDate)}</span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">{release.description}</p>
                  
                  <div className="flex items-center mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(release.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-blue-600 ml-1">
                      ({release.reviewCount})
                    </span>
                  </div>
                  
                  <div className="flex items-center mb-3">
                    <span className="text-lg font-bold text-gray-900">${release.price}</span>
                    {release.originalPrice && (
                      <span className="text-sm text-gray-500 line-through ml-2">${release.originalPrice}</span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>{release.category}</span>
                    <span>{release.inStock ? `${release.stockCount} in stock` : 'Out of stock'}</span>
                  </div>
                  
                  <button 
                    className={`w-full py-2 rounded text-sm font-medium transition-colors ${
                      release.inStock 
                        ? 'bg-yellow-400 hover:bg-yellow-500 text-gray-900' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                    disabled={!release.inStock}
                  >
                    <div className="flex items-center justify-center">
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      {release.inStock ? 'Add to Cart' : 'Out of Stock'}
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
                    Category
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Release Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedReleases.map((release) => (
                  <tr key={release.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-16 w-16">
                          <img className="h-16 w-16 rounded-md object-contain p-1" src={release.image} alt={release.name} />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{release.name}</div>
                          <div className="text-sm text-gray-500 line-clamp-1">{release.description}</div>
                          <div className="mt-1">
                            <span className={`px-2 py-1 text-xs font-bold rounded ${getBadgeColor(release.badge)}`}>
                              {release.badge.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {release.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${release.price}
                      {release.originalPrice && (
                        <div className="text-xs text-gray-500 line-through">${release.originalPrice}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 mr-1" />
                        <span>{release.rating} ({release.reviewCount})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(release.releaseDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <div className={`h-2 w-2 rounded-full mr-2 ${release.inStock ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        {release.inStock ? `${release.stockCount} in stock` : 'Out of stock'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button 
                        className={`mr-3 ${
                          release.inStock 
                            ? 'text-blue-600 hover:text-blue-900' 
                            : 'text-gray-400 cursor-not-allowed'
                        }`}
                        disabled={!release.inStock}
                      >
                        Add to Cart
                      </button>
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
          <h2 className="text-2xl font-bold text-gray-900 mb-6">New Releases by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 4).map((category) => {
              const categoryReleases = mockNewReleases.filter(r => r.category === category);
              return (
                <div key={category} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="text-center">
                    <div className="bg-gray-100 rounded-lg p-4 mb-3">
                      <Package className="h-12 w-12 mx-auto text-gray-400" />
                    </div>
                    <h3 className="font-medium text-gray-900">{category}</h3>
                    <p className="text-sm text-gray-500 mt-1">{categoryReleases.length} new products</p>
                    <button className="mt-3 text-blue-600 text-sm font-medium">View All</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Sparkles className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">New Arrivals</h3>
              <p className="text-sm text-gray-600">Latest products added daily</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Award className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Quality Checked</h3>
              <p className="text-sm text-gray-600">All products verified</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Clock className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Quick Updates</h3>
              <p className="text-sm text-gray-600">Fresh inventory weekly</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <TrendingUp className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Trending Now</h3>
              <p className="text-sm text-gray-600">What's popular this week</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewReleasesPage;