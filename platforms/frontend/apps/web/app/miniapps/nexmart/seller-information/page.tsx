'use client';

import React, { useState } from 'react';
import { Star, DollarSign, Package, MapPin, Clock, TrendingUp, TrendingDown, Heart, ShoppingCart, Filter, Grid3X3, List, Search, Users, Award, Shield, Globe, BarChart3, MessageSquare, ThumbsUp, ThumbsDown, MessageCircle, Plus, Minus, User, Calendar, Flag, Reply, Edit, Trash2, X, Check, Store, Phone, Mail, Building2, PackageCheck, PackageX, Truck, Clock4, AlertCircle, CheckCircle, StarHalf } from 'lucide-react';

interface Seller {
  id: string;
  name: string;
  logo: string;
  rating: number;
  reviewCount: number;
  joinDate: string;
  responseRate: number;
  responseTime: string;
  verified: boolean;
  location: string;
  description: string;
  products: number;
  categories: string[];
  contact: {
    email: string;
    phone: string;
    website: string;
  };
  policies: {
    shipping: string;
    returns: string;
    warranty: string;
  };
  performance: {
    onTimeShipping: number;
    customerSatisfaction: number;
    qualityScore: number;
  };
}

interface Product {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviewCount: number;
  image: string;
  category: string;
  inStock: boolean;
  isPrimeEligible: boolean;
  discount?: number;
}

const SellerInformation = () => {
  const [seller] = useState<Seller>({
    id: '1',
    name: 'TechBrand Pro',
    logo: 'TB',
    rating: 4.7,
    reviewCount: 2450,
    joinDate: '2019-03-15',
    responseRate: 98,
    responseTime: 'Within hours',
    verified: true,
    location: 'San Francisco, CA',
    description: 'We are a leading technology company specializing in high-quality electronics. Our products are designed with the user in mind, combining innovative technology with sleek design.',
    products: 156,
    categories: ['Electronics', 'Computers', 'Accessories'],
    contact: {
      email: 'support@techbrandpro.com',
      phone: '+1 (800) 123-4567',
      website: 'www.techbrandpro.com'
    },
    policies: {
      shipping: 'We offer free shipping on orders over $35. Standard shipping takes 3-5 business days.',
      returns: 'We accept returns within 30 days of purchase. Items must be in original condition.',
      warranty: 'All products come with a 1-year manufacturer warranty.'
    },
    performance: {
      onTimeShipping: 97,
      customerSatisfaction: 95,
      qualityScore: 96
    }
  });

  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones Pro',
      price: 129.99,
      rating: 4.8,
      reviewCount: 1248,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      inStock: true,
      isPrimeEligible: true,
      discount: 28
    },
    {
      id: '2',
      name: 'Smart Watch Series 7',
      price: 299.99,
      rating: 4.6,
      reviewCount: 892,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      inStock: true,
      isPrimeEligible: true
    },
    {
      id: '3',
      name: 'Noise Cancelling Earbuds',
      price: 89.99,
      rating: 4.5,
      reviewCount: 789,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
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
      inStock: false,
      isPrimeEligible: true
    },
    {
      id: '5',
      name: 'Bluetooth Speaker',
      price: 79.99,
      rating: 4.4,
      reviewCount: 654,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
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
      inStock: true,
      isPrimeEligible: true
    }
  ]);

  const [activeTab, setActiveTab] = useState('overview');
  const [sortBy, setSortBy] = useState('featured');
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
        return products; // Mock implementation
      default:
        return products; // Relevance sorting would be implemented
    }
  };

  const filteredProducts = sortProducts(products, sortBy);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Seller Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center py-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-3xl font-bold text-blue-600">{seller.logo}</span>
                </div>
              </div>
              <div className="ml-6">
                <div className="flex items-center">
                  <h1 className="text-2xl font-bold text-gray-900">{seller.name}</h1>
                  {seller.verified && (
                    <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded-full flex items-center">
                      <Shield className="h-3 w-3 mr-1" />
                      Verified Seller
                    </span>
                  )}
                </div>
                <div className="flex items-center mt-2">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`h-4 w-4 ${i < Math.floor(seller.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                      />
                    ))}
                    {seller.rating % 1 !== 0 && (
                      <StarHalf className="h-4 w-4 text-yellow-400 fill-current" />
                    )}
                  </div>
                  <span className="ml-2 text-sm text-gray-600">
                    {seller.rating} ({seller.reviewCount.toLocaleString()} reviews)
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center text-sm text-gray-500">
                  <div className="flex items-center mr-4">
                    <Store className="h-4 w-4 mr-1" />
                    <span>Member since {new Date(seller.joinDate).getFullYear()}</span>
                  </div>
                  <div className="flex items-center mr-4">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{seller.location}</span>
                  </div>
                  <div className="flex items-center">
                    <Package className="h-4 w-4 mr-1" />
                    <span>{seller.products} products</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 md:mt-0 md:ml-auto flex space-x-3">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center">
                <MessageCircle className="h-5 w-5 mr-2" />
                Contact Seller
              </button>
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center">
                <Heart className="h-5 w-5 mr-2" />
                Follow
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
              { id: 'overview', name: 'Overview', icon: Store },
              { id: 'products', name: 'Products', icon: Package },
              { id: 'reviews', name: 'Reviews', icon: Star },
              { id: 'policies', name: 'Policies', icon: FileText },
              { id: 'contact', name: 'Contact', icon: Mail },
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

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {/* Seller Description */}
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">About {seller.name}</h2>
                <p className="text-gray-700">{seller.description}</p>
                
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border border-gray-200 rounded-lg p-4 text-center">
                    <Package className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <h3 className="font-semibold">{seller.products}</h3>
                    <p className="text-sm text-gray-600">Products</p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4 text-center">
                    <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <h3 className="font-semibold">{seller.reviewCount.toLocaleString()}</h3>
                    <p className="text-sm text-gray-600">Reviews</p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4 text-center">
                    <Clock className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                    <h3 className="font-semibold">{seller.responseTime}</h3>
                    <p className="text-sm text-gray-600">Avg. Response</p>
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">Performance Metrics</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <Truck className="h-6 w-6 text-blue-600 mr-3" />
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{seller.performance.onTimeShipping}%</p>
                        <p className="text-sm text-gray-600">On-time Shipping</p>
                      </div>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <Star className="h-6 w-6 text-green-600 mr-3" />
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{seller.performance.customerSatisfaction}%</p>
                        <p className="text-sm text-gray-600">Customer Satisfaction</p>
                      </div>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <PackageCheck className="h-6 w-6 text-purple-600 mr-3" />
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{seller.performance.qualityScore}%</p>
                        <p className="text-sm text-gray-600">Quality Score</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Categories */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Categories</h2>
                <div className="flex flex-wrap gap-2">
                  {seller.categories.map((category, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {category}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Seller Stats */}
            <div>
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Seller Information</h2>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Response Rate</span>
                    <span className="font-medium">{seller.responseRate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Response Time</span>
                    <span className="font-medium">{seller.responseTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Member Since</span>
                    <span className="font-medium">{new Date(seller.joinDate).getFullYear()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location</span>
                    <span className="font-medium">{seller.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Products Listed</span>
                    <span className="font-medium">{seller.products}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6 mt-6">
                <h2 className="text-xl font-semibold mb-4">Top Products</h2>
                <div className="space-y-4">
                  {products.slice(0, 3).map((product) => (
                    <div key={product.id} className="flex items-center">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center mr-3">
                        <Package className="h-8 w-8 text-gray-400" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 line-clamp-1">{product.name}</h3>
                        <div className="flex items-center mt-1">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-500 ml-1">({product.reviewCount})</span>
                        </div>
                        <p className="text-sm font-bold text-gray-900">${product.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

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
                    <button className="p-2 text-gray-500">
                      <Grid3X3 className="h-5 w-5" />
                    </button>
                    <button className="p-2 text-gray-500">
                      <ListIcon className="h-5 w-5" />
                    </button>
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="featured">Sort by: Featured</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="newest">Newest Arrivals</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Product Grid */}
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

            {/* Load More */}
            <div className="mt-8 text-center">
              <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                Load More Products
              </button>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Seller Reviews</h2>
            <div className="flex items-center mb-6">
              <div className="text-4xl font-bold mr-4">{seller.rating}</div>
              <div>
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-6 w-6 ${i < Math.floor(seller.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
                <p className="text-gray-600">{seller.reviewCount.toLocaleString()} reviews</p>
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
                    The seller provided excellent service with fast shipping and quality products. Would definitely purchase again.
                  </p>
                  <div className="mt-2 text-sm text-gray-500">Posted 2 weeks ago</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'policies' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Shipping Policy</h2>
              <p className="text-gray-700">{seller.policies.shipping}</p>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Return Policy</h2>
              <p className="text-gray-700">{seller.policies.returns}</p>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Warranty Policy</h2>
              <p className="text-gray-700">{seller.policies.warranty}</p>
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
              <div className="space-y-4">
                <div className="flex items-center">
                  <Mail className="h-5 w-5 text-gray-500 mr-3" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-gray-600">{seller.contact.email}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Phone className="h-5 w-5 text-gray-500 mr-3" />
                  <div>
                    <p className="font-medium">Phone</p>
                    <p className="text-gray-600">{seller.contact.phone}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Globe className="h-5 w-5 text-gray-500 mr-3" />
                  <div>
                    <p className="font-medium">Website</p>
                    <p className="text-gray-600">{seller.contact.website}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Send Message</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter subject"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={4}
                    placeholder="Enter your message"
                  ></textarea>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Send Message
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// FileText component for the policies tab
const FileText = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

// ListIcon component for the list view button
const ListIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
  </svg>
);

// HeartIcon component for the favorite button
const HeartIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

// StarHalf component for half-star ratings
const StarHalf = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
  </svg>
);

export default SellerInformation;