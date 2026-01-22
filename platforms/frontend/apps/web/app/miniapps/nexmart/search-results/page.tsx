'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  Star, 
  Heart, 
  ShoppingCart, 
  Package, 
  Tag, 
  TrendingUp, 
  DollarSign, 
  Shield, 
  MapPin, 
  ChevronDown, 
  ChevronRight,
  Minus,
  Plus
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
    availability: 'In Stock'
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
    availability: 'In Stock'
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
    availability: 'In Stock'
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
    availability: 'In Stock'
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
    availability: 'In Stock'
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
    availability: 'In Stock'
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
    availability: 'Out of Stock'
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
    availability: 'In Stock'
  }
];

const mockCategories = [
  { id: 'all', name: 'All Categories', count: 8 },
  { id: 'electronics', name: 'Electronics', count: 4 },
  { id: 'fashion', name: 'Fashion', count: 1 },
  { id: 'home-kitchen', name: 'Home & Kitchen', count: 1 },
  { id: 'sports-fitness', name: 'Sports & Fitness', count: 1 },
  { id: 'home-office', name: 'Home & Office', count: 1 }
];

const mockBrands = [
  { name: 'SoundMax', count: 1 },
  { name: 'FitTrack', count: 1 },
  { name: 'EcoWear', count: 1 },
  { name: 'ThermoCup', count: 1 },
  { name: 'ChargePro', count: 1 },
  { name: 'FlexiFit', count: 1 },
  { name: 'SoundWave', count: 1 },
  { name: 'ComfortPro', count: 1 }
];

const mockRatings = [
  { rating: 4, count: 8, label: '4 Stars & Up' },
  { rating: 3, count: 8, label: '3 Stars & Up' },
  { rating: 2, count: 8, label: '2 Stars & Up' },
  { rating: 1, count: 8, label: '1 Star & Up' }
];

const SearchResultsPage = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'price-low' | 'price-high' | 'rating' | 'newest'>('relevance');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 300]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedRatings, setSelectedRatings] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('wireless');
  const [cartItems, setCartItems] = useState(3);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);

  // Filter products based on selections
  const filteredProducts = mockProducts.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category.toLowerCase().includes(selectedCategory);
    const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.brand);
    const matchesRating = selectedRatings.length === 0 || selectedRatings.some(rating => product.rating >= rating);
    const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
    
    return matchesCategory && matchesBrand && matchesRating && matchesPrice;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'relevance') return 0; // Keep original order
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'newest') return 0; // For demo, keep original order
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = sortedProducts.slice(startIndex, startIndex + itemsPerPage);

  const addToCart = (productId: string) => {
    setCartItems(prev => prev + 1);
    alert(`Added to cart: ${productId}`);
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) 
        ? prev.filter(b => b !== brand) 
        : [...prev, brand]
    );
  };

  const toggleRating = (rating: number) => {
    setSelectedRatings(prev => 
      prev.includes(rating) 
        ? prev.filter(r => r !== rating) 
        : [...prev, rating]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Bar */}
      <div className="bg-yellow-400 p-4">
        <div className="max-w-7xl mx-auto flex items-center">
          <button 
            className="p-2 rounded-lg hover:bg-yellow-500 mr-2"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-5 w-5" />
          </button>
          <div className="flex-1 flex">
            <input
              type="text"
              placeholder="Search products..."
              className="w-full text-gray-900 rounded-l-lg py-2 px-4 focus:outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="bg-gray-200 text-gray-900 border-l border-gray-300 rounded-r-lg px-4">
              <Search className="h-5 w-5" />
            </button>
          </div>
          <button className="ml-4 p-2 rounded-lg hover:bg-yellow-500 relative">
            <ShoppingCart className="h-6 w-6" />
            <span className="absolute top-0 right-0 bg-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {cartItems}
            </span>
          </button>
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
              <h3 className="font-medium text-gray-900 mb-3 flex justify-between items-center">
                <span>Category</span>
                <ChevronDown className="h-4 w-4" />
              </h3>
              <ul className="space-y-2">
                {mockCategories.map((category) => (
                  <li key={category.id}>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="category"
                        checked={selectedCategory === category.id}
                        onChange={() => setSelectedCategory(category.id)}
                        className="mr-2"
                      />
                      <span className="text-sm">
                        {category.name} <span className="text-gray-500">({category.count})</span>
                      </span>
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
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-600 mt-1">
                  <span>${priceRange[0]}</span>
                  <span>${priceRange[1]}</span>
                </div>
              </div>
            </div>
            
            {/* Brand Filter */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3 flex justify-between items-center">
                <span>Brand</span>
                <ChevronDown className="h-4 w-4" />
              </h3>
              <ul className="space-y-2">
                {mockBrands.map((brand) => (
                  <li key={brand.name}>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(brand.name)}
                        onChange={() => toggleBrand(brand.name)}
                        className="mr-2"
                      />
                      <span className="text-sm">
                        {brand.name} <span className="text-gray-500">({brand.count})</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Customer Reviews */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-3 flex justify-between items-center">
                <span>Customer Reviews</span>
                <ChevronDown className="h-4 w-4" />
              </h3>
              <ul className="space-y-2">
                {mockRatings.map((rating) => (
                  <li key={rating.rating}>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedRatings.includes(rating.rating)}
                        onChange={() => toggleRating(rating.rating)}
                        className="mr-2"
                      />
                      <div className="flex items-center">
                        <div className="flex text-yellow-400 mr-2">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${i < rating.rating ? 'fill-current' : ''}`} 
                            />
                          ))}
                        </div>
                        <span className="text-sm">& Up <span className="text-gray-500">({rating.count})</span></span>
                      </div>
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
            {/* Results Header */}
            <div className="bg-white rounded-lg shadow p-4 mb-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-gray-600">
                    {sortedProducts.length} results for <span className="font-bold">"{searchQuery}"</span>
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedCategory !== 'all' && (
                      <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm">
                        {mockCategories.find(c => c.id === selectedCategory)?.name}
                        <button 
                          className="ml-1 text-gray-500 hover:text-gray-700"
                          onClick={() => setSelectedCategory('all')}
                        >
                          ✕
                        </button>
                      </span>
                    )}
                    {selectedBrands.map(brand => (
                      <span key={brand} className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm">
                        {brand}
                        <button 
                          className="ml-1 text-gray-500 hover:text-gray-700"
                          onClick={() => toggleBrand(brand)}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                    {selectedRatings.map(rating => (
                      <span key={rating} className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm">
                        {rating} Stars & Up
                        <button 
                          className="ml-1 text-gray-500 hover:text-gray-700"
                          onClick={() => toggleRating(rating)}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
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
            
            {/* Results Count */}
            <div className="mb-4 flex justify-between items-center">
              <p className="text-gray-600 text-sm">
                Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedProducts.length)} of {sortedProducts.length} results
              </p>
            </div>
            
            {/* Products Grid/List */}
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
                        <button className="p-1 bg-white rounded-full shadow-md hover:bg-gray-100">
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
                      <h3 className="font-medium text-gray-900 text-sm line-clamp-2 mb-1">{product.name}</h3>
                      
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
                            <Shield className="h-4 w-4 text-blue-600" />
                            <span className="text-xs text-blue-600 ml-1">Prime</span>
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
                      <h3 className="font-medium text-gray-900 mb-1">{product.name}</h3>
                      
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
                      
                      <div className="flex items-center mb-2">
                        <Package className="h-4 w-4 text-gray-500 mr-1" />
                        <span className="text-sm text-gray-600">In Stock</span>
                      </div>
                      
                      <div className="flex items-center mb-3">
                        {product.isPrimeEligible && (
                          <div className="flex items-center mr-4">
                            <Shield className="h-4 w-4 text-blue-600 mr-1" />
                            <span className="text-sm text-blue-600">Prime Eligible</span>
                          </div>
                        )}
                        <div className="flex items-center">
                          <Tag className="h-4 w-4 text-gray-500 mr-1" />
                          <span className="text-sm text-gray-600">{product.category}</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between">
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
                        <button className="p-2 border border-gray-300 rounded ml-2">
                          <Heart className="h-5 w-5" />
                        </button>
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
                    <ChevronLeft className="h-5 w-5" />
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
      </div>
    </div>
  );
};

export default SearchResultsPage;