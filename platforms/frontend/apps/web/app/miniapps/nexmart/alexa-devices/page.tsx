'use client';

import React, { useState } from 'react';
import { Search, Speaker, Home, Watch, Lightbulb, Tv, Smartphone, Settings, Star, ShoppingCart, Heart, Filter, Grid, List } from 'lucide-react';

interface Device {
  id: number;
  name: string;
  description: string;
  image: string;
  rating: number;
  reviews: number;
  price: string;
  category: string;
  isPrime: boolean;
  isNew: boolean;
  features: string[];
}

const AlexaDevices = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', name: 'All Devices' },
    { id: 'speakers', name: 'Smart Speakers' },
    { id: 'displays', name: 'Smart Displays' },
    { id: 'smart-home', name: 'Smart Home' },
    { id: 'wearables', name: 'Wearables' },
    { id: 'phones', name: 'Phones & Communication' },
  ];

  const devices: Device[] = [
    {
      id: 1,
      name: 'Echo Dot (5th Gen)',
      description: 'Our most popular smart speaker with Alexa',
      image: 'https://via.placeholder.com/300x200/1f2937/ffffff?text=Echo+Dot',
      rating: 4.5,
      reviews: 89456,
      price: '$49.99',
      category: 'speakers',
      isPrime: true,
      isNew: true,
      features: ['Voice Control', 'Music Streaming', 'Smart Home Hub']
    },
    {
      id: 2,
      name: 'Echo Show 8',
      description: 'HD smart display with Alexa',
      image: 'https://via.placeholder.com/300x200/374151/ffffff?text=Echo+Show',
      rating: 4.4,
      reviews: 23456,
      price: '$89.99',
      category: 'displays',
      isPrime: true,
      isNew: false,
      features: ['Video Calling', 'Smart Home Control', 'Recipe Display']
    },
    {
      id: 3,
      name: 'Echo Studio',
      description: 'Premium smart speaker with Dolby Atmos',
      image: 'https://via.placeholder.com/300x200/4b5563/ffffff?text=Echo+Studio',
      rating: 4.6,
      reviews: 12345,
      price: '$149.99',
      category: 'speakers',
      isPrime: false,
      isNew: false,
      features: ['3D Audio', 'Music Streaming', 'Smart Home Hub']
    },
    {
      id: 4,
      name: 'Ring Video Doorbell',
      description: 'See, hear and speak to anyone at your door',
      image: 'https://via.placeholder.com/300x200/6b7280/ffffff?text=Ring+Doorbell',
      rating: 4.3,
      reviews: 34567,
      price: '$99.99',
      category: 'smart-home',
      isPrime: true,
      isNew: false,
      features: ['Motion Detection', 'Two-Way Talk', 'HD Video']
    },
    {
      id: 5,
      name: 'Echo Flex',
      description: 'Compact smart speaker with smart plug',
      image: 'https://via.placeholder.com/300x200/9ca3af/ffffff?text=Echo+Flex',
      rating: 4.2,
      reviews: 18765,
      price: '$24.99',
      category: 'speakers',
      isPrime: true,
      isNew: true,
      features: ['Voice Control', 'Always Connected', 'LED Indicator']
    },
    {
      id: 6,
      name: 'Amazon Smart Thermostat',
      description: 'Energy-efficient temperature control',
      image: 'https://via.placeholder.com/300x200/d1d5db/ffffff?text=Thermostat',
      rating: 4.1,
      reviews: 9876,
      price: '$129.99',
      category: 'smart-home',
      isPrime: false,
      isNew: false,
      features: ['Energy Savings', 'Voice Control', 'Scheduling']
    }
  ];

  const filteredDevices = devices.filter(device => {
    const matchesCategory = selectedCategory === 'all' || device.category === selectedCategory;
    const matchesSearch = device.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          device.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Speaker className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Alexa & Devices</h1>
          </div>
          <p className="text-gray-600">Discover smart devices powered by Alexa to make your life easier</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search devices, features, or categories..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-4">
              <button className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                <Filter className="h-5 w-5 mr-2" />
                Filters
              </button>
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button 
                  className={`p-2 ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-5 w-5" />
                </button>
                <button 
                  className={`p-2 ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Categories</h2>
              <ul className="space-y-2">
                {categories.map((category) => (
                  <li key={category.id}>
                    <button
                      className={`w-full text-left px-3 py-2 rounded-lg ${
                        selectedCategory === category.id
                          ? 'bg-blue-100 text-blue-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      <div className="flex items-center">
                        {category.id === 'speakers' && <Speaker className="h-4 w-4 mr-2" />}
                        {category.id === 'displays' && <Tv className="h-4 w-4 mr-2" />}
                        {category.id === 'smart-home' && <Home className="h-4 w-4 mr-2" />}
                        {category.id === 'wearables' && <Watch className="h-4 w-4 mr-2" />}
                        {category.id === 'phones' && <Smartphone className="h-4 w-4 mr-2" />}
                        {category.id === 'all' && <Settings className="h-4 w-4 mr-2" />}
                        {category.name}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Smart Home Essentials</h2>
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-medium">Echo Dot</h3>
                    <p className="text-sm text-gray-600">Smart speaker</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-medium">Ring Doorbell</h3>
                    <p className="text-sm text-gray-600">Security</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-medium">Smart Bulbs</h3>
                    <p className="text-sm text-gray-600">Lighting</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedCategory === 'all' ? 'All Devices' : categories.find(c => c.id === selectedCategory)?.name}
                <span className="text-gray-500 text-base font-normal ml-2">({filteredDevices.length} results)</span>
              </h2>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDevices.map((device) => (
                  <div key={device.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                    <div className="p-4">
                      <div className="flex flex-col">
                        <div className="flex justify-center mb-4">
                          <img 
                            src={device.image} 
                            alt={device.name} 
                            className="w-40 h-40 object-contain"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-gray-900">{device.name}</h3>
                            {device.isNew && (
                              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                                New
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm mb-3">{device.description}</p>
                          <div className="flex items-center mb-2">
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-4 w-4 ${i < Math.floor(device.rating) ? 'fill-current' : ''}`} 
                                />
                              ))}
                            </div>
                            <span className="text-gray-600 text-sm ml-1">({device.reviews})</span>
                          </div>
                          <p className="text-lg font-bold text-blue-600 mb-3">{device.price}</p>
                          
                          <div className="mb-4">
                            <h4 className="text-sm font-medium text-gray-900 mb-1">Key Features:</h4>
                            <ul className="text-xs text-gray-600 space-y-1">
                              {device.features.slice(0, 2).map((feature, idx) => (
                                <li key={idx} className="flex items-center">
                                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2"></div>
                                  {feature}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          {device.isPrime && (
                            <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded mb-3">
                              Prime Exclusive
                            </span>
                          )}
                        </div>
                        
                        <div className="flex space-x-2">
                          <button className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center">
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
            ) : (
              <div className="space-y-4">
                {filteredDevices.map((device) => (
                  <div key={device.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex">
                    <img 
                      src={device.image} 
                      alt={device.name} 
                      className="w-24 h-24 object-contain rounded mr-4"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <div>
                          <div className="flex items-center mb-1">
                            <h3 className="font-semibold text-gray-900 mr-2">{device.name}</h3>
                            {device.isNew && (
                              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                                New
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm mb-2">{device.description}</p>
                          <div className="flex items-center mb-2">
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-4 w-4 ${i < Math.floor(device.rating) ? 'fill-current' : ''}`} 
                                />
                              ))}
                            </div>
                            <span className="text-gray-600 text-sm ml-1">({device.reviews})</span>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 mb-2">
                            {device.features.map((feature, idx) => (
                              <span key={idx} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                                {feature}
                              </span>
                            ))}
                          </div>
                          
                          {device.isPrime && (
                            <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded mr-2">
                              Prime Exclusive
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-blue-600 mb-2">{device.price}</p>
                          <div className="flex space-x-2">
                            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center">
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
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            <div className="mt-8 flex justify-center">
              <nav className="flex items-center space-x-2">
                <button className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                  Previous
                </button>
                <button className="px-3 py-2 rounded-lg bg-blue-500 text-white">1</button>
                <button className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">2</button>
                <button className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">3</button>
                <button className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlexaDevices;