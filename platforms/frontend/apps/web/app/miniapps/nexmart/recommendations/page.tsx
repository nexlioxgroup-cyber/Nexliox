'use client';

import React, { useState } from 'react';
import { Star, DollarSign, Package, MapPin, Clock, TrendingUp, TrendingDown, Heart, ShoppingCart, Filter, Grid3X3, List, Search, Users, Award, Shield, Globe, BarChart3, Target, Zap, Users2, TrendingUpIcon, Flame, Gift, Sparkles } from 'lucide-react';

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
  isNew?: boolean;
  recommendationReason: string;
}

interface RecommendationCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const Recommendations = () => {
  const [activeCategory, setActiveCategory] = useState('personalized');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortOption, setSortOption] = useState('relevance');
  const [searchQuery, setSearchQuery] = useState('');

  const recommendationCategories: RecommendationCategory[] = [
    {
      id: 'personalized',
      title: 'Personalized For You',
      description: 'Based on your browsing and purchase history',
      icon: <Target className="h-5 w-5" />
    },
    {
      id: 'frequently-bought',
      title: 'Frequently Bought Together',
      description: 'Items that customers often buy together',
      icon: <ShoppingCart className="h-5 w-5" />
    },
    {
      id: 'trending',
      title: 'Trending Now',
      description: 'Currently popular items',
      icon: <TrendingUp className="h-5 w-5" />
    },
    {
      id: 'based-on-view',
      title: 'Based on Viewing History',
      description: 'Items similar to what you\'ve viewed',
      icon: <EyeIcon className="h-5 w-5" />
    },
    {
      id: 'for-you',
      title: 'Recommended For You',
      description: 'Handpicked items just for you',
      icon: <Sparkles className="h-5 w-5" />
    }
  ];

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
      isNew: true,
      recommendationReason: 'Based on your recent electronics purchases'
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
      recommendationReason: 'Frequently bought with your fitness tracker'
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
      recommendationReason: 'Similar to items you viewed recently'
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
      recommendationReason: 'Complements your smartphone purchase'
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
      recommendationReason: 'Trending in your category'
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
      recommendationReason: 'Based on your gaming setup'
    }
  ];

  const sortProducts = (products: Product[], option: string) => {
    switch (option) {
      case 'price-low':
        return [...products].sort((a, b) => a.price - b.price);
      case 'price-high':
        return [...products].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...products].sort((a, b) => b.rating - a.rating);
      case 'newest':
        return [...products].sort((a, b) => (a.isNew ? 1 : 0) - (b.isNew ? 1 : 0)).reverse();
      case 'discount':
        return [...products].sort((a, b) => (b.discount || 0) - (a.discount || 0));
      default:
        return products; // Relevance sorting would be implemented
    }
  };

  const filteredProducts = sortProducts(products, sortOption);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <Target className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Recommendations</h1>
              <p className="text-gray-600 mt-2">Personalized product recommendations based on your preferences</p>
            </div>
          </div>
        </div>

        {/* Recommendation Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {recommendationCategories.map((category) => (
            <div
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`bg-white rounded-lg shadow p-6 cursor-pointer transition-all ${
                activeCategory === category.id 
                  ? 'border-2 border-blue-500 ring-2 ring-blue-200' 
                  : 'hover:shadow-md'
              }`}
            >
              <div className="flex items-center">
                <div className="p-3 rounded-lg bg-blue-100 text-blue-600 mr-4">
                  {category.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{category.title}</h3>
                  <p className="text-gray-600 text-sm mt-1">{category.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="relative w-full md:w-64 mb-4 md:mb-0">
              <input
                type="text"
                placeholder="Search recommendations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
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
                <option value="relevance">Sort by: Relevance</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Newest Arrivals</option>
                <option value="discount">Best Discounts</option>
              </select>
            </div>
          </div>
        </div>

        {/* Recommendations Header */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">
              {recommendationCategories.find(cat => cat.id === activeCategory)?.title}
            </h2>
            <div className="flex items-center text-sm text-gray-500">
              <span>{filteredProducts.length} recommendations</span>
            </div>
          </div>
          <p className="text-gray-600 mt-1">
            {recommendationCategories.find(cat => cat.id === activeCategory)?.description}
          </p>
        </div>

        {/* Product Grid */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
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
                  {product.isNew && (
                    <div className="absolute top-2 right-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
                      NEW
                    </div>
                  )}
                  {product.isPrimeEligible && (
                    <div className="absolute top-10 right-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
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
                  <div className="mt-3 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block">
                    {product.recommendationReason}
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
              <div key={product.id} className="bg-white rounded-lg shadow p-4 flex">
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
                  <div className="mt-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block">
                    {product.recommendationReason}
                  </div>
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

        {/* Recommendation Insights */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">How Recommendations Work</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600 w-12 h-12 flex items-center justify-center mb-4">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Personalized Suggestions</h3>
              <p className="text-gray-600">
                We analyze your browsing history, purchase patterns, and preferences to suggest products you'll love.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="p-3 rounded-full bg-green-100 text-green-600 w-12 h-12 flex items-center justify-center mb-4">
                <Users2 className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Community Insights</h3>
              <p className="text-gray-600">
                See what similar customers are buying and trending items in your category of interest.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600 w-12 h-12 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Smart Algorithms</h3>
              <p className="text-gray-600">
                Our advanced algorithms consider multiple factors to provide you with the most relevant recommendations.
              </p>
            </div>
          </div>
        </div>

        {/* Load More */}
        <div className="mt-8 text-center">
          <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            Load More Recommendations
          </button>
        </div>
      </div>
    </div>
  );
};

// EyeIcon component for the viewing history category
const EyeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

// HeartIcon component for the favorite button
const HeartIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

export default Recommendations;