'use client';

import React, { useState, useEffect } from 'react';
import { Filter, Sliders, X, Plus, Minus, Star, DollarSign, Tag, Package, MapPin, Clock, TrendingUp, TrendingDown, ChevronDown, ChevronRight } from 'lucide-react';

interface FilterOption {
  id: string;
  name: string;
  count: number;
  selected: boolean;
}

interface FilterCategory {
  id: string;
  name: string;
  options: FilterOption[];
  expanded: boolean;
}

interface Product {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviewCount: number;
  image: string;
  category: string;
  brand: string;
  inStock: boolean;
}

const SearchFilters = () => {
  const [categories, setCategories] = useState<FilterCategory[]>([
    {
      id: 'brand',
      name: 'Brand',
      expanded: true,
      options: [
        { id: 'apple', name: 'Apple', count: 120, selected: false },
        { id: 'samsung', name: 'Samsung', count: 95, selected: false },
        { id: 'sony', name: 'Sony', count: 78, selected: false },
        { id: 'lg', name: 'LG', count: 65, selected: false },
        { id: 'dell', name: 'Dell', count: 52, selected: false },
        { id: 'hp', name: 'HP', count: 48, selected: false },
        { id: 'lenovo', name: 'Lenovo', count: 41, selected: false },
        { id: 'microsoft', name: 'Microsoft', count: 35, selected: false },
      ]
    },
    {
      id: 'price',
      name: 'Price',
      expanded: true,
      options: [
        { id: 'under-50', name: 'Under $50', count: 240, selected: false },
        { id: '50-100', name: '$50 - $100', count: 180, selected: false },
        { id: '100-200', name: '$100 - $200', count: 150, selected: false },
        { id: '200-500', name: '$200 - $500', count: 95, selected: false },
        { id: 'over-500', name: 'Over $500', count: 75, selected: false },
      ]
    },
    {
      id: 'rating',
      name: 'Customer Reviews',
      expanded: true,
      options: [
        { id: '4-plus', name: '4 Stars & Up', count: 320, selected: false },
        { id: '3-plus', name: '3 Stars & Up', count: 450, selected: false },
        { id: '2-plus', name: '2 Stars & Up', count: 520, selected: false },
        { id: '1-plus', name: '1 Star & Up', count: 680, selected: false },
      ]
    },
    {
      id: 'category',
      name: 'Category',
      expanded: true,
      options: [
        { id: 'electronics', name: 'Electronics', count: 420, selected: false },
        { id: 'computers', name: 'Computers', count: 280, selected: false },
        { id: 'home', name: 'Home & Kitchen', count: 350, selected: false },
        { id: 'fashion', name: 'Fashion', count: 520, selected: false },
        { id: 'beauty', name: 'Beauty', count: 290, selected: false },
        { id: 'sports', name: 'Sports', count: 180, selected: false },
        { id: 'books', name: 'Books', count: 150, selected: false },
        { id: 'toys', name: 'Toys', count: 120, selected: false },
      ]
    },
    {
      id: 'deals',
      name: 'Deals & Discounts',
      expanded: true,
      options: [
        { id: 'prime', name: 'Prime Eligible', count: 380, selected: false },
        { id: 'sale', name: 'On Sale', count: 210, selected: false },
        { id: 'clearance', name: 'Clearance', count: 85, selected: false },
        { id: 'subscribe', name: 'Subscribe & Save', count: 65, selected: false },
      ]
    }
  ]);

  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones',
      price: 89.99,
      rating: 4.5,
      reviewCount: 1248,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'Sony',
      inStock: true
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
      inStock: true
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
      inStock: false
    },
    {
      id: '4',
      name: 'Wireless Mouse',
      price: 29.99,
      rating: 4.7,
      reviewCount: 2103,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'Logitech',
      inStock: true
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
      inStock: true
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
      inStock: true
    }
  ]);

  const [sortOption, setSortOption] = useState('relevance');
  const [showFilters, setShowFilters] = useState(true);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);

  const toggleCategory = (categoryId: string) => {
    setCategories(prev => 
      prev.map(cat => 
        cat.id === categoryId ? { ...cat, expanded: !cat.expanded } : cat
      )
    );
  };

  const toggleOption = (categoryId: string, optionId: string) => {
    setCategories(prev => 
      prev.map(cat => 
        cat.id === categoryId 
          ? { 
              ...cat, 
              options: cat.options.map(opt => 
                opt.id === optionId ? { ...opt, selected: !opt.selected } : opt
              ) 
            } 
          : cat
      )
    );
  };

  const clearAllFilters = () => {
    setCategories(prev => 
      prev.map(cat => ({
        ...cat,
        options: cat.options.map(opt => ({ ...opt, selected: false }))
      }))
    );
  };

  const applyFilters = () => {
    // In a real app, this would update the product list based on selected filters
    console.log('Filters applied');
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
          <h1 className="text-3xl font-bold text-gray-900">Search Filters</h1>
          <p className="text-gray-600 mt-2">Refine your search results with filters</p>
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
                {categories.map((category) => (
                  <div key={category.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                    <button
                      onClick={() => toggleCategory(category.id)}
                      className="flex justify-between items-center w-full text-left mb-3"
                    >
                      <h3 className="font-medium text-gray-900">{category.name}</h3>
                      {category.expanded ? 
                        <ChevronDown className="h-5 w-5 text-gray-500" /> : 
                        <ChevronRight className="h-5 w-5 text-gray-500" />
                      }
                    </button>

                    {category.expanded && (
                      <div className="space-y-3">
                        {category.options.map((option) => (
                          <div key={option.id} className="flex items-center">
                            <input
                              type="checkbox"
                              id={option.id}
                              checked={option.selected}
                              onChange={() => toggleOption(category.id, option.id)}
                              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                            <label 
                              htmlFor={option.id} 
                              className="ml-3 flex justify-between items-center w-full text-sm text-gray-700"
                            >
                              <span>{option.name}</span>
                              <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2 py-0.5 rounded-full">
                                {option.count}
                              </span>
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {/* Price Range Filter */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="font-medium text-gray-900 mb-3">Price Range</h3>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">$</span>
                      <input
                        type="number"
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Min"
                      />
                      <span className="text-sm text-gray-500">to</span>
                      <input
                        type="number"
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        placeholder="Max"
                      />
                    </div>
                    <div className="pt-2">
                      <input
                        type="range"
                        min="0"
                        max="1000"
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                        className="w-full"
                      />
                      <input
                        type="range"
                        min="0"
                        max="1000"
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={applyFilters}
                className="w-full mt-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center"
              >
                <Filter className="h-5 w-5 mr-2" />
                Apply Filters
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Results Header */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div>
                  <p className="text-gray-700">
                    <span className="font-medium">1-16</span> of over <span className="font-medium">1,000</span> results for 
                    <span className="font-medium"> "wireless headphones"</span>
                  </p>
                </div>
                <div className="mt-4 md:mt-0 flex items-center space-x-4">
                  <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex items-center text-blue-600 hover:text-blue-800"
                  >
                    <Filter className="h-5 w-5 mr-1" />
                    Filters
                  </button>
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
                {categories.flatMap(cat => 
                  cat.options.filter(opt => opt.selected).map(opt => (
                    <div key={`${cat.id}-${opt.id}`} className="flex items-center bg-blue-100 text-blue-800 rounded-full px-3 py-1 mr-2 mb-2">
                      <span className="text-sm">{cat.name}: {opt.name}</span>
                      <button 
                        onClick={() => toggleOption(cat.id, opt.id)}
                        className="ml-2 text-blue-800 hover:text-blue-900"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
                {categories.some(cat => cat.options.some(opt => opt.selected)) && (
                  <button 
                    onClick={clearAllFilters}
                    className="text-blue-600 hover:text-blue-800 text-sm ml-2"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                  <div className="p-4">
                    <div className="flex justify-center">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-48 h-48 flex items-center justify-center">
                        <Package className="h-12 w-12 text-gray-400" />
                      </div>
                    </div>
                    <div className="mt-4">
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
                      <div className="mt-2">
                        <span className="text-xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
                        {product.inStock ? (
                          <span className="ml-2 text-sm text-green-600">In Stock</span>
                        ) : (
                          <span className="ml-2 text-sm text-red-600">Out of Stock</span>
                        )}
                      </div>
                      <div className="mt-3 flex items-center">
                        <span className="text-sm text-gray-500">Brand: {product.brand}</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-4 py-3 flex justify-between">
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Add to Cart
                    </button>
                    <button className="text-gray-600 hover:text-gray-800 text-sm">
                      <HeartIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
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

// HeartIcon component for the favorite button
const HeartIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

export default SearchFilters;