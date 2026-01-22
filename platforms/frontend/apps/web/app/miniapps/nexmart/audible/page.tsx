'use client';

import React, { useState } from 'react';
import { Search, Headphones, Star, Filter, Grid, List, ShoppingCart, Heart, Play, Clock, User, Award, Volume2 } from 'lucide-react';

interface Audiobook {
  id: number;
  title: string;
  author: string;
  narrator: string;
  cover: string;
  rating: number;
  reviews: number;
  price: string;
  category: string;
  duration: string;
  published: string;
  isPrime: boolean;
  isAudiblePlus: boolean;
}

const AudiblePage = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'fiction', name: 'Fiction' },
    { id: 'non-fiction', name: 'Non-Fiction' },
    { id: 'mystery', name: 'Mystery & Thriller' },
    { id: 'romance', name: 'Romance' },
    { id: 'sci-fi', name: 'Sci-Fi & Fantasy' },
    { id: 'biography', name: 'Biography' },
    { id: 'business', name: 'Business' },
    { id: 'self-help', name: 'Self-Help' },
  ];

  const audiobooks: Audiobook[] = [
    {
      id: 1,
      title: 'The Midnight Library',
      author: 'Matt Haig',
      narrator: 'Carey Mulligan',
      cover: 'https://via.placeholder.com/150x200/3b82f6/ffffff?text=Audiobook',
      rating: 4.3,
      reviews: 12456,
      price: '$22.95',
      category: 'fiction',
      duration: '9 hrs and 24 mins',
      published: '2020',
      isPrime: true,
      isAudiblePlus: true
    },
    {
      id: 2,
      title: 'Project Hail Mary',
      author: 'Andy Weir',
      narrator: 'Ray Porter',
      cover: 'https://via.placeholder.com/150x200/ef4444/ffffff?text=Audiobook',
      rating: 4.8,
      reviews: 8932,
      price: '$24.95',
      category: 'sci-fi',
      duration: '15 hrs and 54 mins',
      published: '2021',
      isPrime: true,
      isAudiblePlus: true
    },
    {
      id: 3,
      title: 'Educated',
      author: 'Tara Westover',
      narrator: 'Julia Whelan',
      cover: 'https://via.placeholder.com/150x200/10b981/ffffff?text=Audiobook',
      rating: 4.7,
      reviews: 15678,
      price: '$23.95',
      category: 'biography',
      duration: '12 hrs and 1 min',
      published: '2018',
      isPrime: true,
      isAudiblePlus: false
    },
    {
      id: 4,
      title: 'Atomic Habits',
      author: 'James Clear',
      narrator: 'James Clear',
      cover: 'https://via.placeholder.com/150x200/8b5cf6/ffffff?text=Audiobook',
      rating: 4.7,
      reviews: 23456,
      price: '$19.95',
      category: 'self-help',
      duration: '7 hrs and 50 mins',
      published: '2018',
      isPrime: true,
      isAudiblePlus: true
    },
    {
      id: 5,
      title: 'Becoming',
      author: 'Michelle Obama',
      narrator: 'Michelle Obama',
      cover: 'https://via.placeholder.com/150x200/f97316/ffffff?text=Audiobook',
      rating: 4.8,
      reviews: 34567,
      price: '$25.95',
      category: 'biography',
      duration: '19 hrs and 3 mins',
      published: '2018',
      isPrime: false,
      isAudiblePlus: false
    },
    {
      id: 6,
      title: 'The Girl on the Train',
      author: 'Paula Hawkins',
      narrator: 'Clare Corbett',
      cover: 'https://via.placeholder.com/150x200/ec4899/ffffff?text=Audiobook',
      rating: 4.1,
      reviews: 18765,
      price: '$21.95',
      category: 'mystery',
      duration: '10 hrs and 26 mins',
      published: '2015',
      isPrime: true,
      isAudiblePlus: true
    }
  ];

  const filteredAudiobooks = audiobooks.filter(book => {
    const matchesCategory = selectedCategory === 'all' || book.category === selectedCategory;
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          book.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Headphones className="h-8 w-8 text-orange-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Audible Audiobooks</h1>
          </div>
          <p className="text-gray-600">Listen to bestsellers, new releases, and award-winning audiobooks</p>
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
                placeholder="Search audiobooks, authors, or topics..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-4">
              <button className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                <Filter className="h-5 w-5 mr-2" />
                Filters
              </button>
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button 
                  className={`p-2 ${viewMode === 'grid' ? 'bg-orange-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-5 w-5" />
                </button>
                <button 
                  className={`p-2 ${viewMode === 'list' ? 'bg-orange-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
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
                          ? 'bg-orange-100 text-orange-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      {category.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Special Offers</h2>
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-medium">30-Day Free Trial</h3>
                    <p className="text-sm text-gray-600">3 months for $5.95</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-medium">Audible Plus</h3>
                    <p className="text-sm text-gray-600">Listen to 1000s of audiobooks</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedCategory === 'all' ? 'All Audiobooks' : categories.find(c => c.id === selectedCategory)?.name}
                <span className="text-gray-500 text-base font-normal ml-2">({filteredAudiobooks.length} results)</span>
              </h2>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAudiobooks.map((book) => (
                  <div key={book.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                    <div className="p-4">
                      <div className="flex">
                        <img 
                          src={book.cover} 
                          alt={book.title} 
                          className="w-24 h-32 object-cover rounded mr-4"
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 line-clamp-2">{book.title}</h3>
                          <p className="text-gray-600 text-sm mb-1">by {book.author}</p>
                          <p className="text-gray-600 text-sm mb-1">Narrated by {book.narrator}</p>
                          <div className="flex items-center mb-2">
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-4 w-4 ${i < Math.floor(book.rating) ? 'fill-current' : ''}`} 
                                />
                              ))}
                            </div>
                            <span className="text-gray-600 text-sm ml-1">({book.reviews})</span>
                          </div>
                          <p className="text-lg font-bold text-orange-600">{book.price}</p>
                          <p className="text-sm text-gray-600 flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {book.duration}
                          </p>
                          {book.isPrime && (
                            <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded mt-1">
                              Prime
                            </span>
                          )}
                          {book.isAudiblePlus && (
                            <span className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded mt-1 ml-1">
                              Plus
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 flex space-x-2">
                        <button className="flex-1 bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center">
                          <ShoppingCart className="h-4 w-4 mr-1" />
                          Buy
                        </button>
                        <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                          <Heart className="h-5 w-5" />
                        </button>
                        <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                          <Play className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAudiobooks.map((book) => (
                  <div key={book.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex">
                    <img 
                      src={book.cover} 
                      alt={book.title} 
                      className="w-16 h-20 object-cover rounded mr-4"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{book.title}</h3>
                          <p className="text-gray-600 text-sm mb-1">by {book.author}</p>
                          <p className="text-gray-600 text-sm mb-1">Narrated by {book.narrator}</p>
                          <div className="flex items-center mb-1">
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-4 w-4 ${i < Math.floor(book.rating) ? 'fill-current' : ''}`} 
                                />
                              ))}
                            </div>
                            <span className="text-gray-600 text-sm ml-1">({book.reviews})</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600 mb-2">
                            <Clock className="h-4 w-4 mr-1" />
                            <span>{book.duration}</span>
                            <span className="mx-2">•</span>
                            <User className="h-4 w-4 mr-1" />
                            <span>{book.published}</span>
                          </div>
                          {book.isPrime && (
                            <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded mr-2">
                              Prime
                            </span>
                          )}
                          {book.isAudiblePlus && (
                            <span className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                              Plus
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-orange-600 mb-2">{book.price}</p>
                          <div className="flex space-x-2">
                            <button className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center">
                              <ShoppingCart className="h-4 w-4 mr-1" />
                              Buy
                            </button>
                            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                              <Heart className="h-5 w-5" />
                            </button>
                            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                              <Play className="h-5 w-5" />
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
                <button className="px-3 py-2 rounded-lg bg-orange-500 text-white">1</button>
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

export default AudiblePage;