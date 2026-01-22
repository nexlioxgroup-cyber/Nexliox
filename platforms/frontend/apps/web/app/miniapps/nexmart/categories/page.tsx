'use client';

import React, { useState } from 'react';
import { Search, Grid, List, Filter, Star, Truck, Shield, RotateCcw, Headphones, MapPin, Heart, Share, Package } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  productCount: number;
  subcategories: Subcategory[];
}

interface Subcategory {
  id: string;
  name: string;
  productCount: number;
}

const mockCategories: Category[] = [
  {
    id: 'electronics',
    name: 'Electronics',
    description: 'Smartphones, laptops, tablets and accessories',
    icon: '📱',
    productCount: 12500,
    subcategories: [
      { id: 'smartphones', name: 'Smartphones', productCount: 3200 },
      { id: 'laptops', name: 'Laptops', productCount: 2800 },
      { id: 'tablets', name: 'Tablets', productCount: 1500 },
      { id: 'headphones', name: 'Headphones', productCount: 2100 },
      { id: 'cameras', name: 'Cameras', productCount: 1900 },
      { id: 'smartwatches', name: 'Smart Watches', productCount: 1800 },
    ]
  },
  {
    id: 'home',
    name: 'Home & Kitchen',
    description: 'Furniture, decor, appliances and kitchen essentials',
    icon: '🏠',
    productCount: 8900,
    subcategories: [
      { id: 'furniture', name: 'Furniture', productCount: 2200 },
      { id: 'kitchen', name: 'Kitchen', productCount: 1800 },
      { id: 'appliances', name: 'Appliances', productCount: 1600 },
      { id: 'decor', name: 'Home Decor', productCount: 1400 },
      { id: 'garden', name: 'Garden', productCount: 1200 },
      { id: 'lighting', name: 'Lighting', productCount: 700 },
    ]
  },
  {
    id: 'fashion',
    name: 'Fashion',
    description: 'Clothing, shoes, accessories and jewelry',
    icon: '👕',
    productCount: 15600,
    subcategories: [
      { id: 'mens', name: 'Men\'s Fashion', productCount: 3800 },
      { id: 'womens', name: 'Women\'s Fashion', productCount: 4200 },
      { id: 'kids', name: 'Kids Fashion', productCount: 2800 },
      { id: 'shoes', name: 'Shoes', productCount: 2500 },
      { id: 'accessories', name: 'Accessories', productCount: 2300 },
    ]
  },
  {
    id: 'beauty',
    name: 'Beauty & Health',
    description: 'Skincare, makeup, hair care and personal care',
    icon: '💄',
    productCount: 7200,
    subcategories: [
      { id: 'skincare', name: 'Skincare', productCount: 1900 },
      { id: 'makeup', name: 'Makeup', productCount: 2100 },
      { id: 'haircare', name: 'Hair Care', productCount: 1600 },
      { id: 'fragrances', name: 'Fragrances', productCount: 800 },
      { id: 'tools', name: 'Beauty Tools', productCount: 800 },
    ]
  },
  {
    id: 'sports',
    name: 'Sports & Outdoors',
    description: 'Fitness, outdoor gear, team sports and recreation',
    icon: '⚽',
    productCount: 6400,
    subcategories: [
      { id: 'fitness', name: 'Fitness', productCount: 1800 },
      { id: 'outdoor', name: 'Outdoor', productCount: 1600 },
      { id: 'team-sports', name: 'Team Sports', productCount: 1400 },
      { id: 'cycling', name: 'Cycling', productCount: 900 },
      { id: 'water-sports', name: 'Water Sports', productCount: 700 },
    ]
  },
  {
    id: 'books',
    name: 'Books & Media',
    description: 'Books, movies, music and educational materials',
    icon: '📚',
    productCount: 4200,
    subcategories: [
      { id: 'fiction', name: 'Fiction', productCount: 1200 },
      { id: 'non-fiction', name: 'Non-Fiction', productCount: 1000 },
      { id: 'education', name: 'Education', productCount: 800 },
      { id: 'audiobooks', name: 'Audiobooks', productCount: 600 },
      { id: 'movies', name: 'Movies', productCount: 600 },
    ]
  },
  {
    id: 'automotive',
    name: 'Automotive',
    description: 'Car accessories, tools and maintenance supplies',
    icon: '🚗',
    productCount: 3800,
    subcategories: [
      { id: 'car-accessories', name: 'Car Accessories', productCount: 1200 },
      { id: 'tools', name: 'Tools', productCount: 800 },
      { id: 'parts', name: 'Parts', productCount: 1000 },
      { id: 'maintenance', name: 'Maintenance', productCount: 800 },
    ]
  },
  {
    id: 'toys',
    name: 'Toys & Games',
    description: 'Toys, games, puzzles and educational items',
    icon: '🧸',
    productCount: 5100,
    subcategories: [
      { id: 'action-figures', name: 'Action Figures', productCount: 900 },
      { id: 'board-games', name: 'Board Games', productCount: 800 },
      { id: 'puzzles', name: 'Puzzles', productCount: 700 },
      { id: 'dolls', name: 'Dolls', productCount: 600 },
      { id: 'educational', name: 'Educational Toys', productCount: 1100 },
    ]
  }
];

const CategoryNavigationPage = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredCategories = mockCategories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.subcategories.some(sub => 
      sub.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const selectedCategoryData = selectedCategory 
    ? mockCategories.find(cat => cat.id === selectedCategory)
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Bar */}
      <div className="bg-yellow-400 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center bg-white rounded-lg p-2 shadow">
            <Search className="h-5 w-5 text-gray-400 ml-2" />
            <input
              type="text"
              placeholder="Search categories or products..."
              className="flex-1 px-4 py-2 focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg ml-2">
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">All Departments</h1>
          <p className="text-gray-600 mt-2">Browse all product categories</p>
        </div>

        {/* View Toggle */}
        <div className="flex justify-end mb-4">
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              className={`p-2 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-5 w-5" />
            </button>
            <button
              className={`p-2 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
              onClick={() => setViewMode('list')}
            >
              <List className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Categories Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCategories.map((category) => (
              <div 
                key={category.id} 
                className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedCategory(category.id)}
              >
                <div className="p-6">
                  <div className="text-4xl mb-3">{category.icon}</div>
                  <h3 className="font-bold text-lg text-gray-900 mb-1">{category.name}</h3>
                  <p className="text-gray-600 text-sm mb-3">{category.description}</p>
                  <div className="flex items-center text-sm text-gray-500">
                    <Package className="h-4 w-4 mr-1" />
                    <span>{category.productCount.toLocaleString()} products</span>
                  </div>
                </div>
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                  <div className="flex flex-wrap gap-1">
                    {category.subcategories.slice(0, 3).map((sub) => (
                      <span key={sub.id} className="text-xs bg-gray-200 px-2 py-1 rounded">
                        {sub.name}
                      </span>
                    ))}
                    {category.subcategories.length > 3 && (
                      <span className="text-xs text-blue-600 font-medium">+{category.subcategories.length - 3} more</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Products
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subcategories
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCategories.map((category) => (
                  <tr key={category.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedCategory(category.id)}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-2xl mr-3">{category.icon}</span>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{category.name}</div>
                          <div className="text-sm text-gray-500">{category.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {category.productCount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex flex-wrap gap-1">
                        {category.subcategories.slice(0, 3).map((sub) => (
                          <span key={sub.id} className="text-xs bg-gray-200 px-2 py-1 rounded">
                            {sub.name}
                          </span>
                        ))}
                        {category.subcategories.length > 3 && (
                          <span className="text-xs text-blue-600 font-medium">+{category.subcategories.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-blue-600 hover:text-blue-900">Browse</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Category Detail Modal */}
        {selectedCategoryData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                      <span className="text-3xl mr-3">{selectedCategoryData.icon}</span>
                      {selectedCategoryData.name}
                    </h2>
                    <p className="text-gray-600">{selectedCategoryData.description}</p>
                  </div>
                  <button 
                    className="text-gray-500 hover:text-gray-700"
                    onClick={() => setSelectedCategory(null)}
                  >
                    ✕
                  </button>
                </div>
                
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Subcategories</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {selectedCategoryData.subcategories.map((sub) => (
                      <div 
                        key={sub.id} 
                        className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                      >
                        <h4 className="font-medium text-gray-900">{sub.name}</h4>
                        <p className="text-sm text-gray-500">{sub.productCount.toLocaleString()} products</p>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <button 
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    onClick={() => setSelectedCategory(null)}
                  >
                    Browse {selectedCategoryData.name}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Package className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Free Delivery</h3>
              <p className="text-sm text-gray-600">Free shipping on orders over $35</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Shield className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Secure Payment</h3>
              <p className="text-sm text-gray-600">Your payment information is secure</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <RotateCcw className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Easy Returns</h3>
              <p className="text-sm text-gray-600">Return within 30 days</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Headphones className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">24/7 Support</h3>
              <p className="text-sm text-gray-600">Dedicated customer support</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryNavigationPage;