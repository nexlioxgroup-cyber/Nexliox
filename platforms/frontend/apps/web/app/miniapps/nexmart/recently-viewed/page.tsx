'use client';

import React, { useState } from 'react';
import { Star, DollarSign, Package, MapPin, Clock, TrendingUp, TrendingDown, Heart, ShoppingCart, Filter, Grid3X3, List, Search, Users, Award, Shield, Globe, BarChart3, Eye, Clock4, History, Trash2, X } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  category: string;
  brand: string;
  inStock: boolean;
  isPrimeEligible: boolean;
  discount?: number;
  viewedAt: string;
  position: number;
}

const RecentlyViewed = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortOption, setSortOption] = useState('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [showClearConfirmation, setShowClearConfirmation] = useState(false);

  const products: Product[] = [
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones Pro',
      price: 129.99,
      originalPrice: 179.99,
      rating: 4.8,
      reviewCount: 1248,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'TechBrand',
      inStock: true,
      isPrimeEligible: true,
      discount: 28,
      viewedAt: '2024-01-15T10:30:00Z',
      position: 1
    },
    {
      id: '2',
      name: 'Smart Watch Series 7',
      price: 299.99,
      rating: 4.6,
      reviewCount: 892,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'TechBrand',
      inStock: true,
      isPrimeEligible: true,
      viewedAt: '2024-01-15T09:15:00Z',
      position: 2
    },
    {
      id: '3',
      name: 'Noise Cancelling Earbuds',
      price: 89.99,
      originalPrice: 119.99,
      rating: 4.5,
      reviewCount: 789,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'AudioPro',
      inStock: true,
      isPrimeEligible: true,
      discount: 25,
      viewedAt: '2024-01-15T08:45:00Z',
      position: 3
    },
    {
      id: '4',
      name: 'Wireless Charging Pad',
      price: 39.99,
      rating: 4.3,
      reviewCount: 567,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'PowerTech',
      inStock: false,
      isPrimeEligible: true,
      viewedAt: '2024-01-14T16:20:00Z',
      position: 4
    },
    {
      id: '5',
      name: 'Bluetooth Speaker',
      price: 79.99,
      originalPrice: 99.99,
      rating: 4.4,
      reviewCount: 654,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'AudioPro',
      inStock: true,
      isPrimeEligible: true,
      discount: 20,
      viewedAt: '2024-01-14T14:30:00Z',
      position: 5
    },
    {
      id: '6',
      name: 'Gaming Mouse Pro',
      price: 59.99,
      rating: 4.7,
      reviewCount: 456,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'GameTech',
      inStock: true,
      isPrimeEligible: true,
      viewedAt: '2024-01-14T12:15:00Z',
      position: 6
    },
    {
      id: '7',
      name: 'Mechanical Keyboard',
      price: 119.99,
      originalPrice: 149.99,
      rating: 4.6,
      reviewCount: 523,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'GameTech',
      inStock: true,
      isPrimeEligible: true,
      discount: 20,
      viewedAt: '2024-01-13T18:45:00Z',
      position: 7
    },
    {
      id: '8',
      name: 'Portable SSD 1TB',
      price: 149.99,
      rating: 4.9,
      reviewCount: 987,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'StoragePro',
      inStock: true,
      isPrimeEligible: true,
      viewedAt: '2024-01-13T15:20:00Z',
      position: 8
    }
  ];

  const sortProducts = (products: Product[], option: string) => {
    switch (option) {
      case 'recent':
        return [...products].sort((a, b) => new Date(b.viewedAt).getTime() - new Date(a.viewedAt).getTime());
      case 'price-low':
        return [...products].sort((a, b) => a.price - b.price);
      case 'price-high':
        return [...products].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...products].sort((a, b) => b.rating - a.rating);
      case 'discount':
        return [...products].sort((a, b) => (b.discount || 0) - (a.discount || 0));
      default:
        return products;
    }
  };

  const filteredProducts = sortProducts(products, sortOption);

  const clearAllViewed = () => {
    setShowClearConfirmation(true);
  };

  const confirmClearAll = () => {
    // In a real app, this would clear the viewed history
    console.log('Cleared all viewed history');
    setShowClearConfirmation(false);
  };

  const removeItem = (id: string) => {
    // In a real app, this would remove the specific item
    console.log(`Removed item ${id} from viewed history`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg mr-4">
                <Eye className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Recently Viewed</h1>
                <p className="text-gray-600 mt-2">Products you've recently looked at</p>
              </div>
            </div>
            <button 
              onClick={clearAllViewed}
              className="flex items-center text-red-600 hover:text-red-800"
            >
              <Trash2 className="h-5 w-5 mr-1" />
              Clear All
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold">{filteredProducts.length} items viewed</h2>
              <p className="text-gray-600 mt-1">
                Last viewed: {new Date(products[0]?.viewedAt || '').toLocaleString()}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center border border-gray-300 rounded-md">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-500'}`}
                >
                  <Grid3X3 className="h-5 w-5" />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-500'}`}
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="recent">Sort by: Most Recent</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="discount">Best Discounts</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow relative">
                <button 
                  onClick={() => removeItem(product.id)}
                  className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-md hover:bg-gray-100 z-10"
                >
                  <X className="h-4 w-4 text-gray-500" />
                </button>
                <div className="relative">
                  <div className="h-48 bg-gray-200 flex items-center justify-center">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center">
                      <Package className="h-12 w-12 text-gray-400" />
                    </div>
                  </div>
                  {product.discount && (
                    <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                      {product.discount}% OFF
                    </div>
                  )}
                  {product.isPrimeEligible && (
                    <div className="absolute top-10 left-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
                      Prime
                    </div>
                  )}
                  <button className="absolute bottom-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-100">
                    <HeartIcon className="h-5 w-5" />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-medium text-gray-900 line-clamp-2">{product.name}</h3>
                  <div className="flex items-center mt-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500 ml-2">({product.reviewCount})</span>
                  </div>
                  <div className="mt-2 flex items-center">
                    {product.originalPrice && (
                      <span className="text-sm text-gray-500 line-through mr-2">${product.originalPrice.toFixed(2)}</span>
                    )}
                    <span className="text-xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
                  </div>
                  <div className="mt-3 flex justify-between items-center">
                    <span className="text-xs text-gray-500">
                      Viewed: {new Date(product.viewedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <button className="bg-blue-600 text-white py-1 px-3 rounded-lg hover:bg-blue-700 text-sm">
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow p-4 flex relative">
                <button 
                  onClick={() => removeItem(product.id)}
                  className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-md hover:bg-gray-100 z-10"
                >
                  <X className="h-4 w-4 text-gray-500" />
                </button>
                <div className="relative">
                  <div className="w-32 h-32 bg-gray-200 flex items-center justify-center">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center">
                      <Package className="h-12 w-12 text-gray-400" />
                    </div>
                  </div>
                  {product.discount && (
                    <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                      {product.discount}% OFF
                    </div>
                  )}
                </div>
                <div className="flex-1 ml-4">
                  <h3 className="text-lg font-medium text-gray-900">{product.name}</h3>
                  <div className="flex items-center mt-1">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500 ml-2">({product.reviewCount})</span>
                  </div>
                  <div className="mt-2 flex items-center">
                    {product.originalPrice && (
                      <span className="text-sm text-gray-500 line-through mr-2">${product.originalPrice.toFixed(2)}</span>
                    )}
                    <span className="text-xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
                  </div>
                  <div className="mt-2 text-sm text-gray-600">Brand: {product.brand}</div>
                  <div className="mt-3 flex justify-between items-center">
                    <div>
                      <span className="text-xs text-gray-500">
                        Viewed: {new Date(product.viewedAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                        <ShoppingCart className="h-4 w-4 mr-1" />
                        Add to Cart
                      </button>
                      <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        <HeartIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Eye className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No recently viewed items</h3>
            <p className="text-gray-500 mb-6">
              Items you view will appear here. Start browsing to see your recently viewed products.
            </p>
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Start Browsing
            </button>
          </div>
        )}

        {/* Recommendation Section */}
        {filteredProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Based on Your Viewing History</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.slice(0, 4).map((product) => (
                <div key={`recommendation-${product.id}`} className="bg-white rounded-lg shadow p-4">
                  <div className="h-32 bg-gray-200 flex items-center justify-center mb-4">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center">
                      <Package className="h-12 w-12 text-gray-400" />
                    </div>
                  </div>
                  <h3 className="font-medium text-gray-900 line-clamp-2">{product.name}</h3>
                  <div className="flex items-center mt-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500 ml-2">({product.reviewCount})</span>
                  </div>
                  <div className="mt-2 flex items-center">
                    {product.originalPrice && (
                      <span className="text-sm text-gray-500 line-through mr-2">${product.originalPrice.toFixed(2)}</span>
                    )}
                    <span className="font-bold text-gray-900">${product.price.toFixed(2)}</span>
                  </div>
                  <button className="mt-3 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm">
                    View Product
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Load More */}
        {filteredProducts.length > 0 && (
          <div className="mt-8 text-center">
            <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Load More Items
            </button>
          </div>
        )}
      </div>

      {/* Clear Confirmation Modal */}
      {showClearConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Clear Recently Viewed Items</h3>
                <button 
                  onClick={() => setShowClearConfirmation(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              
              <p className="text-gray-700 mb-6">
                Are you sure you want to clear all recently viewed items? This action cannot be undone.
              </p>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowClearConfirmation(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmClearAll}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// HeartIcon component for the favorite button
const HeartIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

export default RecentlyViewed;