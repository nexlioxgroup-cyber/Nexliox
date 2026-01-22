'use client';

import React, { useState } from 'react';
import { Grid3X3, List, Filter, Sliders, Star, DollarSign, Tag, Package, MapPin, Clock, TrendingUp, TrendingDown, ChevronDown, ChevronRight, Heart, ShoppingCart, Search } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  description: string;
  productCount: number;
  subcategories: Subcategory[];
  image: string;
}

interface Subcategory {
  id: string;
  name: string;
  productCount: number;
}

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
}

const CategoryListing = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortOption, setSortOption] = useState('relevance');
  const [showFilters, setShowFilters] = useState(true);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const categories: Category[] = [
    {
      id: 'electronics',
      name: 'Electronics',
      description: 'Latest gadgets and electronics',
      productCount: 12500,
      image: '/api/placeholder/300/200',
      subcategories: [
        { id: 'smartphones', name: 'Smartphones', productCount: 2400 },
        { id: 'laptops', name: 'Laptops', productCount: 1800 },
        { id: 'tablets', name: 'Tablets', productCount: 950 },
        { id: 'headphones', name: 'Headphones', productCount: 1200 },
        { id: 'smart-watches', name: 'Smart Watches', productCount: 850 },
        { id: 'cameras', name: 'Cameras', productCount: 650 },
      ]
    },
    {
      id: 'fashion',
      name: 'Fashion',
      description: 'Trendy clothing and accessories',
      productCount: 8700,
      image: '/api/placeholder/300/200',
      subcategories: [
        { id: 'mens-clothing', name: 'Men\'s Clothing', productCount: 2100 },
        { id: 'womens-clothing', name: 'Women\'s Clothing', productCount: 2800 },
        { id: 'footwear', name: 'Footwear', productCount: 1500 },
        { id: 'accessories', name: 'Accessories', productCount: 1200 },
        { id: 'watches', name: 'Watches', productCount: 650 },
        { id: 'jewelry', name: 'Jewelry', productCount: 450 },
      ]
    },
    {
      id: 'home',
      name: 'Home & Kitchen',
      description: 'Everything for your home',
      productCount: 10200,
      image: '/api/placeholder/300/200',
      subcategories: [
        { id: 'kitchen', name: 'Kitchen', productCount: 2200 },
        { id: 'bedding', name: 'Bedding', productCount: 1800 },
        { id: 'furniture', name: 'Furniture', productCount: 1600 },
        { id: 'lighting', name: 'Lighting', productCount: 1100 },
        { id: 'decor', name: 'Home Decor', productCount: 1500 },
        { id: 'storage', name: 'Storage', productCount: 1000 },
      ]
    },
    {
      id: 'books',
      name: 'Books',
      description: 'Bestsellers and new releases',
      productCount: 7500,
      image: '/api/placeholder/300/200',
      subcategories: [
        { id: 'fiction', name: 'Fiction', productCount: 1800 },
        { id: 'non-fiction', name: 'Non-Fiction', productCount: 1600 },
        { id: 'mystery', name: 'Mystery', productCount: 900 },
        { id: 'romance', name: 'Romance', productCount: 750 },
        { id: 'sci-fi', name: 'Sci-Fi & Fantasy', productCount: 1100 },
        { id: 'biography', name: 'Biography', productCount: 550 },
      ]
    },
    {
      id: 'beauty',
      name: 'Beauty & Personal Care',
      description: 'Skincare, makeup, and more',
      productCount: 5800,
      image: '/api/placeholder/300/200',
      subcategories: [
        { id: 'skincare', name: 'Skincare', productCount: 1500 },
        { id: 'makeup', name: 'Makeup', productCount: 1300 },
        { id: 'hair-care', name: 'Hair Care', productCount: 1100 },
        { id: 'fragrance', name: 'Fragrance', productCount: 850 },
        { id: 'tools', name: 'Tools & Accessories', productCount: 650 },
        { id: 'men', name: 'Men\'s Grooming', productCount: 400 },
      ]
    },
    {
      id: 'sports',
      name: 'Sports & Outdoors',
      description: 'Equipment and gear for all sports',
      productCount: 6300,
      image: '/api/placeholder/300/200',
      subcategories: [
        { id: 'fitness', name: 'Fitness', productCount: 1400 },
        { id: 'cycling', name: 'Cycling', productCount: 900 },
        { id: 'outdoor', name: 'Outdoor Recreation', productCount: 1200 },
        { id: 'team-sports', name: 'Team Sports', productCount: 850 },
        { id: 'water-sports', name: 'Water Sports', productCount: 650 },
        { id: 'yoga', name: 'Yoga & Pilates', productCount: 500 },
      ]
    }
  ];

  const products: Product[] = [
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones',
      price: 89.99,
      originalPrice: 129.99,
      rating: 4.5,
      reviewCount: 1248,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'Sony',
      inStock: true,
      isPrimeEligible: true,
      discount: 31
    },
    {
      id: '2',
      name: 'Smart Watch Series 5',
      price: 249.99,
      rating: 4.2,
      reviewCount: 892,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'Apple',
      inStock: true,
      isPrimeEligible: true
    },
    {
      id: '3',
      name: 'Laptop Backpack',
      price: 45.99,
      rating: 4.0,
      reviewCount: 567,
      image: '/api/placeholder/200/200',
      category: 'Accessories',
      brand: 'Dell',
      inStock: false,
      isPrimeEligible: false
    },
    {
      id: '4',
      name: 'Wireless Mouse',
      price: 29.99,
      originalPrice: 39.99,
      rating: 4.7,
      reviewCount: 2103,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'Logitech',
      inStock: true,
      isPrimeEligible: true,
      discount: 25
    },
    {
      id: '5',
      name: 'Noise Cancelling Earbuds',
      price: 129.99,
      rating: 4.3,
      reviewCount: 789,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'Sony',
      inStock: true,
      isPrimeEligible: true
    },
    {
      id: '6',
      name: 'Gaming Keyboard',
      price: 79.99,
      rating: 4.6,
      reviewCount: 456,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'Razer',
      inStock: true,
      isPrimeEligible: true
    }
  ];

  const toggleFilter = (filterId: string) => {
    if (selectedFilters.includes(filterId)) {
      setSelectedFilters(selectedFilters.filter(id => id !== filterId));
    } else {
      setSelectedFilters([...selectedFilters, filterId]);
    }
  };

  const clearAllFilters = () => {
    setSelectedFilters([]);
  };

  const sortProducts = (products: Product[], option: string) => {
    switch (option) {
      case 'price-low':
        return [...products].sort((a, b) => a.price - b.price);
      case 'price-high':
        return [...products].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...products].sort((a, b) => b.rating - a.rating);
      case 'newest':
        return products; // Mock implementation
      default:
        return products; // Relevance sorting would be implemented
    }
  };

  const filteredProducts = sortProducts(products, sortOption);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Category Listing</h1>
          <p className="text-gray-600 mt-2">Browse products by category</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <div className={`${showFilters ? 'w-full lg:w-80' : 'hidden'}`}>
            <div className="bg-white rounded-lg shadow p-6 sticky top-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Filters</h2>
                <button 
                  onClick={clearAllFilters}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Clear all
                </button>
              </div>

              <div className="space-y-6">
                {/* Category Filter */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Category</h3>
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <div key={category.id} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`cat-${category.id}`}
                          checked={selectedFilters.includes(`cat-${category.id}`)}
                          onChange={() => toggleFilter(`cat-${category.id}`)}
                          className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <label 
                          htmlFor={`cat-${category.id}`} 
                          className="ml-3 flex justify-between items-center w-full text-sm text-gray-700"
                        >
                          <span>{category.name}</span>
                          <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2 py-0.5 rounded-full">
                            {category.productCount}
                          </span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Price Range Filter */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Price Range</h3>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">$</span>
                      <input
                        type="number"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Min"
                      />
                      <span className="text-sm text-gray-500">to</span>
                      <input
                        type="number"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Max"
                      />
                    </div>
                    <div className="pt-2">
                      <input
                        type="range"
                        min="0"
                        max="1000"
                        className="w-full"
                      />
                      <input
                        type="range"
                        min="0"
                        max="1000"
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Brand Filter */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Brand</h3>
                  <div className="space-y-2">
                    {['Apple', 'Samsung', 'Sony', 'Dell', 'HP', 'LG'].map((brand, index) => (
                      <div key={index} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`brand-${brand.toLowerCase()}`}
                          checked={selectedFilters.includes(`brand-${brand.toLowerCase()}`)}
                          onChange={() => toggleFilter(`brand-${brand.toLowerCase()}`)}
                          className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <label 
                          htmlFor={`brand-${brand.toLowerCase()}`} 
                          className="ml-3 flex justify-between items-center w-full text-sm text-gray-700"
                        >
                          <span>{brand}</span>
                          <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2 py-0.5 rounded-full">
                            {Math.floor(Math.random() * 100) + 50}
                          </span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rating Filter */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Customer Reviews</h3>
                  <div className="space-y-2">
                    {[4, 3, 2, 1].map((stars) => (
                      <div key={stars} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`rating-${stars}`}
                          checked={selectedFilters.includes(`rating-${stars}`)}
                          onChange={() => toggleFilter(`rating-${stars}`)}
                          className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <label 
                          htmlFor={`rating-${stars}`} 
                          className="ml-3 flex items-center w-full text-sm text-gray-700"
                        >
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`h-4 w-4 ${i < stars ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                              />
                            ))}
                            <span className="ml-1">& Up</span>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Other Filters */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Other</h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="prime-eligible"
                        checked={selectedFilters.includes('prime-eligible')}
                        onChange={() => toggleFilter('prime-eligible')}
                        className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <label 
                        htmlFor="prime-eligible" 
                        className="ml-3 text-sm text-gray-700"
                      >
                        Prime Eligible
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="in-stock"
                        checked={selectedFilters.includes('in-stock')}
                        onChange={() => toggleFilter('in-stock')}
                        className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <label 
                        htmlFor="in-stock" 
                        className="ml-3 text-sm text-gray-700"
                      >
                        In Stock
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="deals"
                        checked={selectedFilters.includes('deals')}
                        onChange={() => toggleFilter('deals')}
                        className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <label 
                        htmlFor="deals" 
                        className="ml-3 text-sm text-gray-700"
                      >
                        On Sale
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Results Header */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div className="flex items-center">
                  <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex items-center text-blue-600 hover:text-blue-800 mr-4"
                  >
                    <Filter className="h-5 w-5 mr-1" />
                    Filters
                  </button>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search in category..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64"
                    />
                    <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                <div className="mt-4 md:mt-0 flex items-center space-x-4">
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
                    <option value="relevance">Sort by: Relevance</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="newest">Newest Arrivals</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active Filters */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="flex flex-wrap items-center">
                <span className="text-sm font-medium text-gray-700 mr-3">Active filters:</span>
                {selectedFilters.map(filter => {
                  let filterName = '';
                  if (filter.startsWith('cat-')) {
                    const catId = filter.split('-')[1];
                    const category = categories.find(c => c.id === catId);
                    filterName = category ? category.name : filter;
                  } else if (filter.startsWith('brand-')) {
                    filterName = filter.split('-')[1].charAt(0).toUpperCase() + filter.split('-')[1].slice(1);
                  } else if (filter.startsWith('rating-')) {
                    filterName = `${filter.split('-')[1]}+ Stars`;
                  } else {
                    filterName = filter.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
                  }
                  
                  return (
                    <div key={filter} className="flex items-center bg-blue-100 text-blue-800 rounded-full px-3 py-1 mr-2 mb-2">
                      <span className="text-sm">{filterName}</span>
                      <button 
                        onClick={() => toggleFilter(filter)}
                        className="ml-2 text-blue-800 hover:text-blue-900"
                      >
                        <XIcon className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
                {selectedFilters.length > 0 && (
                  <button 
                    onClick={clearAllFilters}
                    className="text-blue-600 hover:text-blue-800 text-sm ml-2"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>

            {/* Category Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {categories.map((category) => (
                <div 
                  key={category.id} 
                  className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => console.log(`Navigating to ${category.id}`)}
                >
                  <div className="h-40 bg-gray-200 flex items-center justify-center">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center">
                      <Package className="h-12 w-12 text-gray-400" />
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                    <p className="text-gray-600 text-sm mt-1">{category.description}</p>
                    <div className="mt-3 flex justify-between items-center">
                      <span className="text-sm text-gray-500">{category.productCount} products</span>
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        View All
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Subcategory Tabs */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <h2 className="text-xl font-semibold mb-4">Subcategories</h2>
              <div className="flex flex-wrap gap-2">
                {categories[0].subcategories.map((subcategory) => (
                  <button
                    key={subcategory.id}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
                  >
                    {subcategory.name} ({subcategory.productCount})
                  </button>
                ))}
              </div>
            </div>

            {/* Product Results */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <h2 className="text-xl font-semibold mb-4">Products in {categories[0].name}</h2>
              
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <div key={product.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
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
                          <div className="absolute top-2 right-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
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
                        <div className="mt-3 flex justify-between">
                          <button className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center">
                            <ShoppingCart className="h-4 w-4 mr-1" />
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
                    <div key={product.id} className="flex border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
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
                        <div className="mt-3 flex items-center space-x-3">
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
                  ))}
                </div>
              )}
            </div>

            {/* Load More */}
            <div className="mt-8 text-center">
              <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                Load More Results
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// XIcon component for the close button
const XIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// HeartIcon component for the favorite button
const HeartIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

export default CategoryListing;