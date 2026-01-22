'use client';

import React, { useState } from 'react';
import { Star, DollarSign, Package, MapPin, Clock, TrendingUp, TrendingDown, Heart, ShoppingCart, Filter, Grid3X3, List, Search, Users, Award, Shield, Globe, BarChart3 } from 'lucide-react';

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
}

interface Brand {
  id: string;
  name: string;
  description: string;
  logo: string;
  followers: number;
  rating: number;
  products: number;
  verified: boolean;
  established: string;
  website: string;
}

const BrandStorefront = () => {
  const [brand] = useState<Brand>({
    id: 'techbrand',
    name: 'TechBrand Pro',
    description: 'Innovative technology solutions for the modern world. We create cutting-edge products that enhance your daily life with premium quality and design.',
    logo: 'TB',
    followers: 24500,
    rating: 4.7,
    products: 156,
    verified: true,
    established: '2015',
    website: 'www.techbrandpro.com'
  });

  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones Pro',
      price: 129.99,
      originalPrice: 179.99,
      rating: 4.8,
      reviewCount: 1248,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'TechBrand Pro',
      inStock: true,
      isPrimeEligible: true,
      discount: 28,
      isNew: true
    },
    {
      id: '2',
      name: 'Smart Watch Series 7',
      price: 299.99,
      rating: 4.6,
      reviewCount: 892,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'TechBrand Pro',
      inStock: true,
      isPrimeEligible: true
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
      brand: 'TechBrand Pro',
      inStock: true,
      isPrimeEligible: true,
      discount: 25
    },
    {
      id: '4',
      name: 'Wireless Charging Pad',
      price: 39.99,
      rating: 4.3,
      reviewCount: 567,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'TechBrand Pro',
      inStock: false,
      isPrimeEligible: true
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
      brand: 'TechBrand Pro',
      inStock: true,
      isPrimeEligible: true,
      discount: 20
    },
    {
      id: '6',
      name: 'Gaming Mouse Pro',
      price: 59.99,
      rating: 4.7,
      reviewCount: 456,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'TechBrand Pro',
      inStock: true,
      isPrimeEligible: true
    }
  ]);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortOption, setSortOption] = useState('featured');
  const [activeTab, setActiveTab] = useState('products');
  const [searchQuery, setSearchQuery] = useState('');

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
        return products; // Featured sorting would be implemented
    }
  };

  const filteredProducts = sortProducts(products, sortOption);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Brand Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center py-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-3xl font-bold text-blue-600">{brand.logo}</span>
                </div>
              </div>
              <div className="ml-6">
                <div className="flex items-center">
                  <h1 className="text-2xl font-bold text-gray-900">{brand.name}</h1>
                  {brand.verified && (
                    <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded-full flex items-center">
                      <Shield className="h-3 w-3 mr-1" />
                      Verified
                    </span>
                  )}
                </div>
                <p className="mt-1 text-gray-600">{brand.description}</p>
                <div className="mt-2 flex flex-wrap items-center text-sm text-gray-500">
                  <div className="flex items-center mr-4">
                    <Users className="h-4 w-4 mr-1" />
                    <span>{brand.followers.toLocaleString()} followers</span>
                  </div>
                  <div className="flex items-center mr-4">
                    <Star className="h-4 w-4 mr-1 text-yellow-400 fill-current" />
                    <span>{brand.rating} rating</span>
                  </div>
                  <div className="flex items-center">
                    <Package className="h-4 w-4 mr-1" />
                    <span>{brand.products} products</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 md:mt-0 md:ml-auto flex space-x-3">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center">
                <Heart className="h-5 w-5 mr-2" />
                Follow
              </button>
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center">
                <Globe className="h-5 w-5 mr-2" />
                Visit Website
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'products', name: 'Products', icon: Package },
              { id: 'about', name: 'About', icon: Award },
              { id: 'reviews', name: 'Reviews', icon: Star },
              { id: 'analytics', name: 'Analytics', icon: BarChart3 },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5 mr-2" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'products' && (
          <div>
            {/* Search and Filters */}
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div className="relative w-full md:w-64 mb-4 md:mb-0">
                  <input
                    type="text"
                    placeholder="Search products..."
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
                    <option value="featured">Sort by: Featured</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="newest">Newest Arrivals</option>
                    <option value="discount">Best Discounts</option>
                  </select>
                </div>
              </div>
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

            {/* Load More */}
            <div className="mt-8 text-center">
              <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                Load More Products
              </button>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">About {brand.name}</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 mb-4">
                Founded in {brand.established}, {brand.name} has been at the forefront of innovation in the technology sector. 
                Our mission is to create products that enhance your daily life with premium quality and design.
              </p>
              <p className="text-gray-700 mb-4">
                We are committed to sustainability and ethical manufacturing practices. Our products are designed to last, 
                reducing electronic waste and providing you with reliable technology for years to come.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                <div className="border border-gray-200 rounded-lg p-4 text-center">
                  <Users className="h-10 w-10 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Customer Focused</h3>
                  <p className="text-sm text-gray-600 mt-1">We put our customers first in everything we do</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 text-center">
                  <TrendingUp className="h-10 w-10 text-green-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Innovation</h3>
                  <p className="text-sm text-gray-600 mt-1">Continuously pushing the boundaries of technology</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 text-center">
                  <Shield className="h-10 w-10 text-yellow-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Quality</h3>
                  <p className="text-sm text-gray-600 mt-1">Rigorous testing ensures premium quality</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Customer Reviews</h2>
            <div className="flex items-center mb-6">
              <div className="text-4xl font-bold mr-4">{brand.rating}</div>
              <div>
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-6 w-6 ${i < Math.floor(brand.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
                <p className="text-gray-600">{brand.followers.toLocaleString()} reviews</p>
              </div>
            </div>
            
            <div className="space-y-6">
              {[1, 2, 3].map((review) => (
                <div key={review} className="border-b border-gray-200 pb-6 last:border-0">
                  <div className="flex items-center">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                    <div className="ml-3">
                      <h4 className="font-medium">Customer {review}</h4>
                      <div className="flex items-center mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-4 w-4 ${i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 text-gray-700">
                    This product exceeded my expectations. The build quality is excellent and it performs better than similar products I've tried. Highly recommend!
                  </p>
                  <div className="mt-2 text-sm text-gray-500">Posted 2 weeks ago</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Brand Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-600">{brand.products}</div>
                <div className="text-sm text-gray-600">Products</div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-600">{brand.followers.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Followers</div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="text-2xl font-bold text-yellow-600">{brand.rating}</div>
                <div className="text-sm text-gray-600">Rating</div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="text-2xl font-bold text-purple-600">87%</div>
                <div className="text-sm text-gray-600">Satisfaction</div>
              </div>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium mb-4">Performance Overview</h3>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <BarChart3 className="h-16 w-16 text-gray-400" />
                <p className="ml-4 text-gray-500">Analytics visualization would appear here</p>
              </div>
            </div>
          </div>
        )}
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

export default BrandStorefront;