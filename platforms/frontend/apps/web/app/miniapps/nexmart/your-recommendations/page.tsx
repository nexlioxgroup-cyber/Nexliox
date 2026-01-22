'use client';

import React, { useState } from 'react';
import { 
  Star, 
  Heart, 
  ShoppingCart, 
  Filter, 
  Grid, 
  List, 
  Package, 
  TrendingUp,
  DollarSign,
  Tag,
  ChevronRight
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  category: string;
  isPrimeEligible: boolean;
  isBestSeller: boolean;
  isInStock: boolean;
  discount?: number;
  deliveryInfo: string;
  primeDelivery: string;
  features: string[];
  brand: string;
  availability: string;
  recommendationReason: string;
}

const mockProducts: Product[] = [
  {
    id: 'p1',
    name: 'Wireless Bluetooth Headphones with Noise Cancellation',
    price: 89.99,
    originalPrice: 129.99,
    rating: 4.7,
    reviewCount: 1245,
    image: '/api/placeholder/300/300',
    category: 'Electronics',
    isPrimeEligible: true,
    isBestSeller: true,
    isInStock: true,
    discount: 30,
    deliveryInfo: 'FREE delivery tomorrow',
    primeDelivery: 'Prime FREE delivery',
    features: ['Noise Cancellation', 'Wireless', '20hr Battery'],
    brand: 'SoundMax',
    availability: 'In Stock',
    recommendationReason: 'Based on your recent searches'
  },
  {
    id: 'p2',
    name: 'Smart Fitness Tracker Watch with Heart Rate Monitor',
    price: 79.99,
    originalPrice: 99.99,
    rating: 4.6,
    reviewCount: 876,
    image: '/api/placeholder/300/300',
    category: 'Electronics',
    isPrimeEligible: true,
    isBestSeller: true,
    isInStock: true,
    discount: 20,
    deliveryInfo: 'FREE delivery tomorrow',
    primeDelivery: 'Prime FREE delivery',
    features: ['Heart Rate Monitor', 'Sleep Tracking', 'Water Resistant'],
    brand: 'FitTrack',
    availability: 'In Stock',
    recommendationReason: 'Frequently bought with items in your cart'
  },
  {
    id: 'p3',
    name: 'Organic Cotton T-Shirt - Pack of 3',
    price: 29.99,
    originalPrice: 39.99,
    rating: 4.5,
    reviewCount: 543,
    image: '/api/placeholder/300/300',
    category: 'Fashion',
    isPrimeEligible: false,
    isBestSeller: false,
    isInStock: true,
    discount: 25,
    deliveryInfo: 'FREE delivery in 2-3 days',
    primeDelivery: 'Prime FREE delivery',
    features: ['Organic Cotton', 'Breathable', 'Machine Washable'],
    brand: 'EcoWear',
    availability: 'In Stock',
    recommendationReason: 'Based on your purchase history'
  },
  {
    id: 'p4',
    name: 'Stainless Steel Vacuum Insulated Water Bottle',
    price: 24.99,
    originalPrice: 34.99,
    rating: 4.8,
    reviewCount: 987,
    image: '/api/placeholder/300/300',
    category: 'Home & Kitchen',
    isPrimeEligible: true,
    isBestSeller: true,
    isInStock: true,
    discount: 28,
    deliveryInfo: 'FREE delivery in 2-3 days',
    primeDelivery: 'Prime FREE delivery',
    features: ['Insulated', 'Leak Proof', 'Keeps drinks cold for 24h'],
    brand: 'ThermoCup',
    availability: 'In Stock',
    recommendationReason: 'Based on items you viewed'
  },
  {
    id: 'p5',
    name: 'Wireless Charging Pad - Fast Charge',
    price: 34.99,
    originalPrice: 49.99,
    rating: 4.4,
    reviewCount: 654,
    image: '/api/placeholder/300/300',
    category: 'Electronics',
    isPrimeEligible: true,
    isBestSeller: false,
    isInStock: true,
    discount: 30,
    deliveryInfo: 'FREE delivery tomorrow',
    primeDelivery: 'Prime FREE delivery',
    features: ['Fast Charging', 'Qi Compatible', 'LED Indicator'],
    brand: 'ChargePro',
    availability: 'In Stock',
    recommendationReason: 'Based on your browsing history'
  },
  {
    id: 'p6',
    name: 'Yoga Mat with Carrying Strap - Extra Thick',
    price: 39.99,
    originalPrice: 54.99,
    rating: 4.7,
    reviewCount: 765,
    image: '/api/placeholder/300/300',
    category: 'Sports & Fitness',
    isPrimeEligible: false,
    isBestSeller: true,
    isInStock: true,
    discount: 27,
    deliveryInfo: 'FREE delivery in 2-3 days',
    primeDelivery: 'Prime FREE delivery',
    features: ['Extra Thick', 'Non-Slip', 'Eco-Friendly'],
    brand: 'FlexiFit',
    availability: 'In Stock',
    recommendationReason: 'Based on your interests'
  },
  {
    id: 'p7',
    name: 'Bluetooth Portable Speaker - Waterproof',
    price: 59.99,
    originalPrice: 79.99,
    rating: 4.6,
    reviewCount: 432,
    image: '/api/placeholder/300/300',
    category: 'Electronics',
    isPrimeEligible: true,
    isBestSeller: false,
    isInStock: false,
    discount: 25,
    deliveryInfo: 'FREE delivery in 3-5 days',
    primeDelivery: 'Prime FREE delivery',
    features: ['Waterproof', '360° Sound', '12h Battery'],
    brand: 'SoundWave',
    availability: 'Out of Stock',
    recommendationReason: 'Based on items you recently viewed'
  },
  {
    id: 'p8',
    name: 'Ergonomic Office Chair with Lumbar Support',
    price: 199.99,
    originalPrice: 249.99,
    rating: 4.5,
    reviewCount: 321,
    image: '/api/placeholder/300/300',
    category: 'Home & Office',
    isPrimeEligible: true,
    isBestSeller: true,
    isInStock: true,
    discount: 20,
    deliveryInfo: 'FREE delivery in 3-5 days',
    primeDelivery: 'Prime FREE delivery',
    features: ['Lumbar Support', 'Adjustable Height', 'Breathable Mesh'],
    brand: 'ComfortPro',
    availability: 'In Stock',
    recommendationReason: 'Based on your recent purchases'
  }
];

const YourRecommendationsPage = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'relevance' | 'price-low' | 'price-high' | 'rating' | 'newest'>('relevance');
  const [showFilters, setShowFilters] = useState(false);
  const [cartItems, setCartItems] = useState(3);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);

  const addToCart = (productId: string) => {
    setCartItems(prev => prev + 1);
    alert(`Added to cart: ${productId}`);
  };

  const toggleWishlist = (productId: string) => {
    alert(`Toggled wishlist for: ${productId}`);
  };

  // Pagination
  const totalPages = Math.ceil(mockProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = mockProducts.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Recommended For You</h1>
          <p className="text-gray-600 mt-1">Based on your browsing and purchase history</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar - Hidden on mobile unless showFilters is true */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-64 bg-white rounded-lg shadow p-4 h-fit lg:sticky top-20`}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900">Filters</h2>
              <button 
                className="lg:hidden text-gray-500"
                onClick={() => setShowFilters(false)}
              >
                ✕
              </button>
            </div>
            
            {/* Category Filter */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Category</h3>
              <ul className="space-y-2">
                {['All', 'Electronics', 'Fashion', 'Home & Kitchen', 'Sports & Fitness', 'Home & Office'].map((category) => (
                  <li key={category}>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-2"
                      />
                      <span className="text-sm">{category}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Price Range Filter */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Price Range</h3>
              <div className="px-2">
                <input
                  type="range"
                  min="0"
                  max="500"
                  defaultValue="500"
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-600 mt-1">
                  <span>$0</span>
                  <span>$500</span>
                </div>
              </div>
            </div>
            
            {/* Brand Filter */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Brand</h3>
              <ul className="space-y-2">
                {['SoundMax', 'FitTrack', 'EcoWear', 'ThermoCup', 'ChargePro', 'FlexiFit', 'SoundWave', 'ComfortPro'].map((brand) => (
                  <li key={brand}>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-2"
                      />
                      <span className="text-sm">{brand}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Prime Eligible */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Prime</h3>
              <label className="flex items-center">
                <input type="checkbox" className="mr-2" />
                <span className="text-sm">Prime Eligible</span>
              </label>
            </div>
            
            {/* Clear All Filters */}
            <button className="w-full text-center text-blue-600 text-sm font-medium py-2">
              Clear All Filters
            </button>
          </div>
          
          {/* Main Content */}
          <div className="flex-1">
            {/* Controls */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-gray-600">
                    Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, mockProducts.length)} of {mockProducts.length} recommendations
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-4 mt-4 md:mt-0">
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                    <button
                      className={`p-2 ${viewMode === 'grid' ? 'bg-gray-200' : ''}`}
                      onClick={() => setViewMode('grid')}
                    >
                      <Grid className="h-5 w-5" />
                    </button>
                    <button
                      className={`p-2 ${viewMode === 'list' ? 'bg-gray-200' : ''}`}
                      onClick={() => setViewMode('list')}
                    >
                      <List className="h-5 w-5" />
                    </button>
                  </div>
                  
                  <select 
                    className="border border-gray-300 rounded-lg px-3 py-2"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                  >
                    <option value="relevance">Sort by: Relevance</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="newest">Newest Arrivals</option>
                  </select>
                </div>
              </div>
            </div>
            
            {/* Recommendations Grid/List */}
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {paginatedProducts.map((product) => (
                  <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                    <div className="relative">
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="w-full h-48 object-contain p-4"
                      />
                      <div className="absolute top-2 right-2">
                        <button 
                          className="p-1 bg-white rounded-full shadow-md hover:bg-gray-100"
                          onClick={() => toggleWishlist(product.id)}
                        >
                          <Heart className="h-4 w-4" />
                        </button>
                      </div>
                      {product.isBestSeller && (
                        <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                          BEST SELLER
                        </div>
                      )}
                      {product.discount && (
                        <div className="absolute bottom-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                          {product.discount}% OFF
                        </div>
                      )}
                    </div>
                    
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-medium text-gray-900 text-sm line-clamp-2 flex-1">{product.name}</h3>
                      </div>
                      
                      <div className="flex items-center mb-2">
                        <div className="flex text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} 
                            />
                          ))}
                        </div>
                        <span className="text-xs text-blue-600 ml-1">
                          ({product.reviewCount})
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <span className="font-bold text-gray-900">${product.price}</span>
                          {product.originalPrice && (
                            <span className="text-xs text-gray-500 line-through ml-1">${product.originalPrice}</span>
                          )}
                        </div>
                        {product.isPrimeEligible && (
                          <div className="flex items-center">
                            <div className="w-4 h-4 bg-blue-600 rounded flex items-center justify-center">
                              <span className="text-white text-xs font-bold">P</span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <p className="text-xs text-gray-600 mb-2">{product.deliveryInfo}</p>
                      
                      <div className="flex justify-between">
                        <button 
                          className={`text-xs px-3 py-1 rounded ${
                            product.isInStock 
                              ? 'bg-yellow-400 hover:bg-yellow-500' 
                              : 'bg-gray-300 cursor-not-allowed'
                          }`}
                          onClick={() => product.isInStock && addToCart(product.id)}
                          disabled={!product.isInStock}
                        >
                          {product.isInStock ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                        <span className="text-xs text-gray-500">{product.availability}</span>
                      </div>
                    </div>
                    
                    <div className="px-4 py-2 bg-gray-50 text-xs text-gray-600">
                      {product.recommendationReason}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {paginatedProducts.map((product) => (
                  <div key={product.id} className="bg-white rounded-lg shadow p-4 flex">
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-32 h-32 object-contain mr-4"
                    />
                    
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <h3 className="font-medium text-gray-900">{product.name}</h3>
                        <button 
                          className="p-1 rounded-full hover:bg-gray-100"
                          onClick={() => toggleWishlist(product.id)}
                        >
                          <Heart className="h-5 w-5" />
                        </button>
                      </div>
                      
                      <div className="flex items-center mb-2">
                        <div className="flex text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} 
                            />
                          ))}
                        </div>
                        <span className="text-xs text-blue-600 ml-1">
                          ({product.reviewCount})
                        </span>
                      </div>
                      
                      <div className="flex items-center mb-2">
                        <span className="font-bold text-gray-900 text-lg">${product.price}</span>
                        {product.originalPrice && (
                          <span className="text-sm text-gray-500 line-through ml-2">${product.originalPrice}</span>
                        )}
                        {product.discount && (
                          <span className="text-sm text-red-600 ml-2">Save {product.discount}%</span>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">{product.deliveryInfo}</p>
                      
                      <div className="flex items-center mb-3">
                        {product.isPrimeEligible && (
                          <div className="flex items-center mr-4">
                            <div className="w-4 h-4 bg-blue-600 rounded flex items-center justify-center mr-1">
                              <span className="text-white text-xs font-bold">P</span>
                            </div>
                            <span className="text-sm text-blue-600">Prime Eligible</span>
                          </div>
                        )}
                        <div className="flex items-center">
                          <Package className="h-4 w-4 text-gray-500 mr-1" />
                          <span className="text-sm text-gray-600">{product.category}</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div className="flex space-x-2">
                          <button 
                            className={`px-4 py-2 rounded ${
                              product.isInStock 
                                ? 'bg-yellow-400 hover:bg-yellow-500' 
                                : 'bg-gray-300 cursor-not-allowed'
                            }`}
                            onClick={() => product.isInStock && addToCart(product.id)}
                            disabled={!product.isInStock}
                          >
                            {product.isInStock ? 'Add to Cart' : 'Out of Stock'}
                          </button>
                        </div>
                        
                        <div className="text-right">
                          <p className="text-xs text-gray-600">{product.recommendationReason}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-8">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className={`p-2 rounded ${
                      currentPage === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <ChevronRight className="h-5 w-5 rotate-180" />
                  </button>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded ${
                        currentPage === page 
                          ? 'bg-yellow-400 text-gray-900' 
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className={`p-2 rounded ${
                      currentPage === totalPages ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Recommendation Categories */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6">More Recommendations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Based on Your Browsing', count: 12, icon: <TrendingUp className="h-8 w-8 text-blue-600" /> },
              { title: 'Frequently Bought Together', count: 8, icon: <Package className="h-8 w-8 text-green-600" /> },
              { title: 'Related to Items You Viewed', count: 15, icon: <Eye className="h-8 w-8 text-purple-600" /> },
              { title: 'Recommended by Others', count: 20, icon: <Star className="h-8 w-8 text-yellow-600" /> }
            ].map((category, index) => (
              <div key={index} className="bg-white rounded-lg shadow p-6 text-center hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex justify-center mb-3">
                  {category.icon}
                </div>
                <h3 className="font-medium text-gray-900 mb-1">{category.title}</h3>
                <p className="text-sm text-gray-600">{category.count} items</p>
                <button className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center justify-center">
                  View All <ChevronRight className="h-4 w-4 ml-1" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default YourRecommendationsPage;