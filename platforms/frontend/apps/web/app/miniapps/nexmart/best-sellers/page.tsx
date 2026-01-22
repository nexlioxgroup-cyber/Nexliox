'use client';

import React, { useState } from 'react';
import { TrendingUp, Star, ShoppingCart, Heart, Share, Filter, Grid, List, Package, Award, Users, BarChart3, Clock } from 'lucide-react';

interface BestSeller {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  rating: number;
  reviewCount: number;
  salesCount: number;
  popularityScore: number;
  releaseDate: Date;
  image: string;
  badge: 'best-seller' | 'trending' | 'top-rated' | 'most-reviewed' | 'new';
  inStock: boolean;
  stockCount: number;
  discountPercentage?: number;
}

const mockBestSellers: BestSeller[] = [
  {
    id: 'bs-1',
    name: 'Wireless Bluetooth Headphones',
    description: 'Premium noise-cancelling headphones with 30-hour battery life',
    price: 129.99,
    originalPrice: 179.99,
    category: 'Electronics',
    rating: 4.8,
    reviewCount: 2456,
    salesCount: 12500,
    popularityScore: 98,
    releaseDate: new Date(Date.now() - 86400000 * 120), // 4 months ago
    image: '/api/placeholder/300/300',
    badge: 'best-seller',
    inStock: true,
    stockCount: 850,
    discountPercentage: 28
  },
  {
    id: 'bs-2',
    name: 'Smart Fitness Tracker',
    description: 'Waterproof fitness tracker with heart rate monitor',
    price: 79.99,
    category: 'Electronics',
    rating: 4.7,
    reviewCount: 1892,
    salesCount: 9800,
    popularityScore: 95,
    releaseDate: new Date(Date.now() - 86400000 * 90), // 3 months ago
    image: '/api/placeholder/300/300',
    badge: 'best-seller',
    inStock: true,
    stockCount: 1200,
    discountPercentage: 15
  },
  {
    id: 'bs-3',
    name: 'Organic Cotton T-Shirt Pack',
    description: '3-pack of premium organic cotton t-shirts',
    price: 39.99,
    originalPrice: 49.99,
    category: 'Fashion',
    rating: 4.6,
    reviewCount: 3241,
    salesCount: 15600,
    popularityScore: 97,
    releaseDate: new Date(Date.now() - 86400000 * 180), // 6 months ago
    image: '/api/placeholder/300/300',
    badge: 'best-seller',
    inStock: true,
    stockCount: 2100,
    discountPercentage: 20
  },
  {
    id: 'bs-4',
    name: 'Stainless Steel Water Bottle',
    description: 'Insulated 32oz water bottle keeps drinks cold for 24 hours',
    price: 24.99,
    category: 'Home & Kitchen',
    rating: 4.9,
    reviewCount: 1567,
    salesCount: 8900,
    popularityScore: 92,
    releaseDate: new Date(Date.now() - 86400000 * 60), // 2 months ago
    image: '/api/placeholder/300/300',
    badge: 'top-rated',
    inStock: true,
    stockCount: 1800,
    discountPercentage: 10
  },
  {
    id: 'bs-5',
    name: 'Protein Powder Vanilla',
    description: 'Plant-based protein with 25g protein per serving',
    price: 34.99,
    originalPrice: 44.99,
    category: 'Health & Nutrition',
    rating: 4.7,
    reviewCount: 2103,
    salesCount: 11200,
    popularityScore: 94,
    releaseDate: new Date(Date.now() - 86400000 * 150), // 5 months ago
    image: '/api/placeholder/300/300',
    badge: 'best-seller',
    inStock: true,
    stockCount: 950,
    discountPercentage: 22
  },
  {
    id: 'bs-6',
    name: 'Yoga Mat Non-Slip',
    description: '5mm thick eco-friendly yoga mat with alignment guides',
    price: 39.99,
    category: 'Sports & Fitness',
    rating: 4.6,
    reviewCount: 1789,
    salesCount: 7800,
    popularityScore: 89,
    releaseDate: new Date(Date.now() - 86400000 * 100), // 3.5 months ago
    image: '/api/placeholder/300/300',
    badge: 'best-seller',
    inStock: true,
    stockCount: 650,
    discountPercentage: 12
  },
  {
    id: 'bs-7',
    name: 'LED Desk Lamp',
    description: 'Adjustable LED desk lamp with multiple brightness levels',
    price: 29.99,
    originalPrice: 39.99,
    category: 'Home & Kitchen',
    rating: 4.5,
    reviewCount: 2431,
    salesCount: 9200,
    popularityScore: 91,
    releaseDate: new Date(Date.now() - 86400000 * 200), // 6.5 months ago
    image: '/api/placeholder/300/300',
    badge: 'most-reviewed',
    inStock: true,
    stockCount: 1400,
    discountPercentage: 25
  },
  {
    id: 'bs-8',
    name: 'Bluetooth Portable Speaker',
    description: 'IPX7 waterproof speaker with 20-hour battery',
    price: 59.99,
    category: 'Electronics',
    rating: 4.6,
    reviewCount: 1678,
    salesCount: 8500,
    popularityScore: 90,
    releaseDate: new Date(Date.now() - 86400000 * 75), // 2.5 months ago
    image: '/api/placeholder/300/300',
    badge: 'trending',
    inStock: true,
    stockCount: 720,
    discountPercentage: 18
  }
];

const BestSellersPage = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popularity' | 'sales' | 'rating' | 'price'>('popularity');
  const [timeFilter, setTimeFilter] = useState<'week' | 'month' | 'all'>('all');

  const categories = Array.from(new Set(mockBestSellers.map(item => item.category)));

  const filteredSellers = mockBestSellers.filter(seller => {
    const matchesCategory = filterCategory === 'all' || seller.category === filterCategory;
    
    let matchesTime = true;
    if (timeFilter === 'week') {
      matchesTime = new Date().getTime() - seller.releaseDate.getTime() <= 7 * 24 * 60 * 60 * 1000;
    } else if (timeFilter === 'month') {
      matchesTime = new Date().getTime() - seller.releaseDate.getTime() <= 30 * 24 * 60 * 60 * 1000;
    }
    
    return matchesCategory && matchesTime;
  });

  const sortedSellers = [...filteredSellers].sort((a, b) => {
    if (sortBy === 'popularity') {
      return b.popularityScore - a.popularityScore;
    } else if (sortBy === 'sales') {
      return b.salesCount - a.salesCount;
    } else if (sortBy === 'rating') {
      return b.rating - a.rating;
    } else if (sortBy === 'price') {
      return a.price - b.price;
    }
    return 0;
  });

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'best-seller': return 'bg-yellow-100 text-yellow-800';
      case 'trending': return 'bg-orange-100 text-orange-800';
      case 'top-rated': return 'bg-blue-100 text-blue-800';
      case 'most-reviewed': return 'bg-green-100 text-green-800';
      case 'new': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Banner */}
      <div className="bg-yellow-400 text-gray-900 py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center">
            <TrendingUp className="h-10 w-10 mr-4" />
            <div>
              <h1 className="text-3xl font-bold">Best Sellers</h1>
              <p className="mt-1">Top selling products across all categories</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Package className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Best Sellers</p>
                <p className="text-2xl font-bold text-gray-900">{mockBestSellers.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                <p className="text-2xl font-bold text-gray-900">
                  {mockBestSellers.reduce((sum, s) => sum + s.reviewCount, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Sales</p>
                <p className="text-2xl font-bold text-gray-900">
                  {mockBestSellers.reduce((sum, s) => sum + s.salesCount, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(mockBestSellers.reduce((sum, s) => sum + s.rating, 0) / mockBestSellers.length).toFixed(1)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Sorting */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button 
              className={`px-4 py-2 rounded-lg ${timeFilter === 'week' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setTimeFilter('week')}
            >
              This Week
            </button>
            <button 
              className={`px-4 py-2 rounded-lg ${timeFilter === 'month' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setTimeFilter('month')}
            >
              This Month
            </button>
            <button 
              className={`px-4 py-2 rounded-lg ${timeFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
              onClick={() => setTimeFilter('all')}
            >
              All Time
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
              onChange={(e) => setSortBy(e.target.value as 'popularity' | 'sales' | 'rating' | 'price')}
            >
              <option value="popularity">Sort by Popularity</option>
              <option value="sales">Sort by Sales</option>
              <option value="rating">Sort by Rating</option>
              <option value="price">Sort by Price</option>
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

        {/* Best Sellers Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedSellers.map((seller, index) => (
              <div key={seller.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={seller.image} 
                    alt={seller.name} 
                    className="w-full h-48 object-contain p-4"
                  />
                  <div className="absolute top-2 left-2">
                    <div className="bg-yellow-400 text-gray-900 font-bold px-2 py-1 rounded-full text-xs">
                      #{index + 1}
                    </div>
                  </div>
                  <div className="absolute top-2 right-2">
                    <button className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                  {seller.discountPercentage && (
                    <div className="absolute bottom-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                      -{seller.discountPercentage}% OFF
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-medium text-gray-900 text-sm line-clamp-2">{seller.name}</h3>
                    <span className={`px-2 py-1 text-xs font-bold rounded ${getBadgeColor(seller.badge)}`}>
                      {seller.badge.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">{seller.description}</p>
                  
                  <div className="flex items-center mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(seller.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-blue-600 ml-1">
                      ({seller.reviewCount.toLocaleString()})
                    </span>
                  </div>
                  
                  <div className="flex items-center mb-3">
                    <span className="text-lg font-bold text-gray-900">${seller.price}</span>
                    {seller.originalPrice && (
                      <span className="text-sm text-gray-500 line-through ml-2">${seller.originalPrice}</span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>{seller.category}</span>
                    <span>Sold: {seller.salesCount.toLocaleString()}</span>
                  </div>
                  
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                      <span className="text-xs">Popularity: {seller.popularityScore}%</span>
                    </div>
                    <span className="text-xs">{seller.inStock ? `${seller.stockCount} in stock` : 'Out of stock'}</span>
                  </div>
                  
                  <button 
                    className={`w-full py-2 rounded text-sm font-medium transition-colors ${
                      seller.inStock 
                        ? 'bg-yellow-400 hover:bg-yellow-500 text-gray-900' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                    disabled={!seller.inStock}
                  >
                    <div className="flex items-center justify-center">
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      {seller.inStock ? 'Add to Cart' : 'Out of Stock'}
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
                    #
                  </th>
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
                    Sales
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Popularity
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
                {sortedSellers.map((seller, index) => (
                  <tr key={seller.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <div className="bg-yellow-400 text-gray-900 font-bold w-8 h-8 rounded-full flex items-center justify-center">
                        {index + 1}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-16 w-16">
                          <img className="h-16 w-16 rounded-md object-contain p-1" src={seller.image} alt={seller.name} />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{seller.name}</div>
                          <div className="text-sm text-gray-500 line-clamp-1">{seller.description}</div>
                          <div className="mt-1">
                            <span className={`px-2 py-1 text-xs font-bold rounded ${getBadgeColor(seller.badge)}`}>
                              {seller.badge.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {seller.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${seller.price}
                      {seller.originalPrice && (
                        <div className="text-xs text-gray-500 line-through">${seller.originalPrice}</div>
                      )}
                      {seller.discountPercentage && (
                        <div className="text-xs text-red-600 font-bold">-{seller.discountPercentage}%</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 mr-1" />
                        <span>{seller.rating} ({seller.reviewCount.toLocaleString()})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {seller.salesCount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                        <span>{seller.popularityScore}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <div className={`h-2 w-2 rounded-full mr-2 ${seller.inStock ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        {seller.inStock ? `${seller.stockCount} in stock` : 'Out of stock'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button 
                        className={`mr-3 ${
                          seller.inStock 
                            ? 'text-blue-600 hover:text-blue-900' 
                            : 'text-gray-400 cursor-not-allowed'
                        }`}
                        disabled={!seller.inStock}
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
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Best Sellers by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 4).map((category) => {
              const categorySellers = mockBestSellers.filter(s => s.category === category);
              const topSeller = categorySellers.reduce((prev, current) => 
                (prev.popularityScore > current.popularityScore) ? prev : current
              );
              
              return (
                <div key={category} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="text-center">
                    <div className="bg-gray-100 rounded-lg p-4 mb-3">
                      <Package className="h-12 w-12 mx-auto text-gray-400" />
                    </div>
                    <h3 className="font-medium text-gray-900">{category}</h3>
                    <p className="text-sm text-gray-500 mt-1">{categorySellers.length} best sellers</p>
                    <div className="mt-3">
                      <p className="text-xs text-gray-600">Top: {topSeller.name}</p>
                      <p className="text-xs text-green-600">Popularity: {topSeller.popularityScore}%</p>
                    </div>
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
            <Award className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Top Rated</h3>
              <p className="text-sm text-gray-600">Customer favorites</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <TrendingUp className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Best Selling</h3>
              <p className="text-sm text-gray-600">Most purchased items</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Users className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Customer Favorite</h3>
              <p className="text-sm text-gray-600">Most reviewed products</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <BarChart3 className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Trending Now</h3>
              <p className="text-sm text-gray-600">Currently popular</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BestSellersPage;