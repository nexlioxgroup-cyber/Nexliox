'use client';

import React, { useState } from 'react';
import { Star, DollarSign, Package, MapPin, Clock, TrendingUp, TrendingDown, Heart, ShoppingCart, Filter, Grid3X3, List, Search, Users, Award, Shield, Globe, BarChart3, Plus, Minus, Trash2, X } from 'lucide-react';

interface ProductFeature {
  name: string;
  value: string;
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
  features: ProductFeature[];
  description: string;
  specifications: { [key: string]: string };
}

const ProductComparison = () => {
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
      brand: 'TechBrand',
      inStock: true,
      isPrimeEligible: true,
      discount: 28,
      description: 'Premium wireless headphones with active noise cancellation and superior sound quality.',
      features: [
        { name: 'Battery Life', value: '30 hours' },
        { name: 'Noise Cancellation', value: 'Active' },
        { name: 'Connectivity', value: 'Bluetooth 5.0' },
        { name: 'Weight', value: '256g' },
        { name: 'Color', value: 'Black' }
      ],
      specifications: {
        'Driver Size': '40mm',
        'Frequency Response': '20Hz - 20kHz',
        'Impedance': '32 Ohms',
        'Microphone': 'Yes',
        'Controls': 'Touch'
      }
    },
    {
      id: '2',
      name: 'Wireless Headphones Elite',
      price: 99.99,
      originalPrice: 149.99,
      rating: 4.5,
      reviewCount: 892,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'AudioPro',
      inStock: true,
      isPrimeEligible: true,
      discount: 33,
      description: 'High-quality wireless headphones with excellent sound and comfortable fit.',
      features: [
        { name: 'Battery Life', value: '24 hours' },
        { name: 'Noise Cancellation', value: 'Passive' },
        { name: 'Connectivity', value: 'Bluetooth 4.2' },
        { name: 'Weight', value: '280g' },
        { name: 'Color', value: 'White' }
      ],
      specifications: {
        'Driver Size': '30mm',
        'Frequency Response': '20Hz - 20kHz',
        'Impedance': '32 Ohms',
        'Microphone': 'Yes',
        'Controls': 'Physical'
      }
    },
    {
      id: '3',
      name: 'Premium Wireless Headphones',
      price: 199.99,
      rating: 4.9,
      reviewCount: 789,
      image: '/api/placeholder/200/200',
      category: 'Electronics',
      brand: 'SoundMax',
      inStock: true,
      isPrimeEligible: true,
      description: 'Top-of-the-line wireless headphones with premium materials and sound quality.',
      features: [
        { name: 'Battery Life', value: '40 hours' },
        { name: 'Noise Cancellation', value: 'Active' },
        { name: 'Connectivity', value: 'Bluetooth 5.2' },
        { name: 'Weight', value: '265g' },
        { name: 'Color', value: 'Silver' }
      ],
      specifications: {
        'Driver Size': '50mm',
        'Frequency Response': '5Hz - 40kHz',
        'Impedance': '32 Ohms',
        'Microphone': 'Yes',
        'Controls': 'Touch'
      }
    }
  ]);

  const [showAddProduct, setShowAddProduct] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const removeProduct = (id: string) => {
    setProducts(products.filter(product => product.id !== id));
  };

  const addProduct = () => {
    // In a real app, this would add a product to the comparison
    setShowAddProduct(false);
  };

  // Get all unique feature names
  const allFeatures = Array.from(
    new Set(products.flatMap(product => product.features.map(feature => feature.name)))
  );

  // Get all unique specifications keys
  const allSpecifications = Array.from(
    new Set(products.flatMap(product => Object.keys(product.specifications)))
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Product Comparison</h1>
              <p className="text-gray-600 mt-2">Compare features and specifications of selected products</p>
            </div>
            <button 
              onClick={() => setShowAddProduct(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Product
            </button>
          </div>
        </div>

        {/* Comparison Summary */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">
              Comparing {products.length} {products.length === 1 ? 'Product' : 'Products'}
            </h2>
            <div className="flex items-center space-x-4">
              <button className="flex items-center text-blue-600 hover:text-blue-800">
                <Filter className="h-5 w-5 mr-1" />
                Filter
              </button>
              <button className="flex items-center text-blue-600 hover:text-blue-800">
                <Grid3X3 className="h-5 w-5 mr-1" />
                Grid View
              </button>
            </div>
          </div>
        </div>

        {/* Product Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden relative">
              <button 
                onClick={() => removeProduct(product.id)}
                className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-md hover:bg-gray-100 z-10"
              >
                <X className="h-4 w-4 text-gray-500" />
              </button>
              <div className="p-4">
                <div className="h-48 bg-gray-200 flex items-center justify-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center">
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
                  <div className="mt-2 flex items-center">
                    {product.originalPrice && (
                      <span className="text-sm text-gray-500 line-through mr-2">${product.originalPrice.toFixed(2)}</span>
                    )}
                    <span className="text-xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
                  </div>
                  <div className="mt-3 flex items-center">
                    <span className="text-sm text-gray-500">Brand: {product.brand}</span>
                  </div>
                  <div className="mt-4 flex space-x-2">
                    <button className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center">
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      Add to Cart
                    </button>
                    <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                      <Heart className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Features Comparison Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold">Features Comparison</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr>
                  <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48">
                    Feature
                  </th>
                  {products.map((product) => (
                    <th key={product.id} className="px-6 py-3 bg-gray-50 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex flex-col items-center">
                        <div className="h-16 w-16 bg-gray-200 flex items-center justify-center mb-2 mx-auto">
                          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center">
                            <Package className="h-8 w-8 text-gray-400" />
                          </div>
                        </div>
                        <span>{product.name.split(' ')[0]}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {allFeatures.map((featureName, index) => (
                  <tr key={featureName} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {featureName}
                    </td>
                    {products.map((product) => {
                      const feature = product.features.find(f => f.name === featureName);
                      return (
                        <td key={product.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                          {feature ? feature.value : 'N/A'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Specifications Comparison Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold">Specifications Comparison</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr>
                  <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48">
                    Specification
                  </th>
                  {products.map((product) => (
                    <th key={product.id} className="px-6 py-3 bg-gray-50 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex flex-col items-center">
                        <div className="h-16 w-16 bg-gray-200 flex items-center justify-center mb-2 mx-auto">
                          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-full flex items-center justify-center">
                            <Package className="h-8 w-8 text-gray-400" />
                          </div>
                        </div>
                        <span>{product.name.split(' ')[0]}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {allSpecifications.map((specName, index) => (
                  <tr key={specName} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {specName}
                    </td>
                    {products.map((product) => (
                      <td key={product.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                        {product.specifications[specName] || 'N/A'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Description Comparison */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold">Product Descriptions</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {products.map((product) => (
              <div key={product.id} className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">{product.name}</h3>
                <p className="text-sm text-gray-600">{product.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing Comparison */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold">Pricing Comparison</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {products.map((product) => (
              <div key={product.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-gray-900">{product.name}</h3>
                    <div className="mt-2">
                      {product.originalPrice && (
                        <span className="text-sm text-gray-500 line-through mr-2">${product.originalPrice.toFixed(2)}</span>
                      )}
                      <span className="text-xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
                    </div>
                    {product.discount && (
                      <div className="mt-1">
                        <span className="text-sm font-medium text-red-600">Save {product.discount}%</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-gray-500 ml-1">({product.reviewCount})</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Product Modal */}
        {showAddProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Add Product to Comparison</h3>
                  <button 
                    onClick={() => setShowAddProduct(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="mb-4">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search products to add..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                <div className="max-h-64 overflow-y-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {[
                        { id: '4', name: 'Budget Wireless Headphones', price: 49.99, rating: 4.0 },
                        { id: '5', name: 'Mid-Range Wireless Headphones', price: 79.99, rating: 4.3 },
                        { id: '6', name: 'High-End Wireless Headphones', price: 299.99, rating: 4.7 },
                      ].map((product) => (
                        <tr key={product.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-md flex items-center justify-center">
                                <Package className="h-6 w-6 text-gray-500" />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{product.name}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ${product.price.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star 
                                    key={i} 
                                    className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                                  />
                                ))}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button 
                              onClick={addProduct}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Add
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowAddProduct(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addProduct}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Add Selected
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductComparison;