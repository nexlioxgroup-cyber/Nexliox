'use client';

import React, { useState } from 'react';
import { Search, BookOpen, Star, Filter, Grid, List, ShoppingCart, Heart, ChevronRight, Clock, User, Award } from 'lucide-react';

interface Book {
  id: number;
  title: string;
  author: string;
  cover: string;
  rating: number;
  reviews: number;
  price: string;
  category: string;
  pages: number;
  published: string;
  isPrime: boolean;
  isKindleUnlimited: boolean;
}

const KindleBooks = () => {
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

  const books: Book[] = [
    {
      id: 1,
      title: 'The Midnight Library',
      author: 'Matt Haig',
      cover: 'https://via.placeholder.com/150x200/3b82f6/ffffff?text=Book',
      rating: 4.3,
      reviews: 12456,
      price: '$12.99',
      category: 'fiction',
      pages: 288,
      published: '2020',
      isPrime: true,
      isKindleUnlimited: true
    },
    {
      id: 2,
      title: 'Project Hail Mary',
      author: 'Andy Weir',
      cover: 'https://via.placeholder.com/150x200/ef4444/ffffff?text=Book',
      rating: 4.8,
      reviews: 8932,
      price: '$13.99',
      category: 'sci-fi',
      pages: 496,
      published: '2021',
      isPrime: true,
      isKindleUnlimited: true
    },
    {
      id: 3,
      title: 'Klara and the Sun',
      author: 'Kazuo Ishiguro',
      cover: 'https://via.placeholder.com/150x200/10b981/ffffff?text=Book',
      rating: 4.1,
      reviews: 7654,
      price: '$14.99',
      category: 'fiction',
      pages: 320,
      published: '2021',
      isPrime: false,
      isKindleUnlimited: true
    },
    {
      id: 4,
      title: 'The Four Winds',
      author: 'Kristin Hannah',
      cover: 'https://via.placeholder.com/150x200/8b5cf6/ffffff?text=Book',
      rating: 4.4,
      reviews: 9876,
      price: '$11.99',
      category: 'fiction',
      pages: 464,
      published: '2021',
      isPrime: true,
      isKindleUnlimited: false
    },
    {
      id: 5,
      title: 'Atomic Habits',
      author: 'James Clear',
      cover: 'https://via.placeholder.com/150x200/f97316/ffffff?text=Book',
      rating: 4.7,
      reviews: 23456,
      price: '$14.49',
      category: 'self-help',
      pages: 320,
      published: '2018',
      isPrime: true,
      isKindleUnlimited: true
    },
    {
      id: 6,
      title: 'The Invisible Life of Addie LaRue',
      author: 'V.E. Schwab',
      cover: 'https://via.placeholder.com/150x200/ec4899/ffffff?text=Book',
      rating: 4.2,
      reviews: 15678,
      price: '$13.49',
      category: 'fiction',
      pages: 560,
      published: '2020',
      isPrime: false,
      isKindleUnlimited: true
    }
  ];

  const filteredBooks = books.filter(book => {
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
            <BookOpen className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Kindle Books</h1>
          </div>
          <p className="text-gray-600">Discover your next favorite book with millions of titles available</p>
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
                placeholder="Search books, authors, or topics..."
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
                    <h3 className="font-medium">Daily Deal</h3>
                    <p className="text-sm text-gray-600">Up to 80% off</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-medium">Best Sellers</h3>
                    <p className="text-sm text-gray-600">Top picks</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedCategory === 'all' ? 'All Books' : categories.find(c => c.id === selectedCategory)?.name}
                <span className="text-gray-500 text-base font-normal ml-2">({filteredBooks.length} results)</span>
              </h2>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBooks.map((book) => (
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
                          <p className="text-lg font-bold text-blue-600">{book.price}</p>
                          {book.isPrime && (
                            <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded mt-1">
                              Prime
                            </span>
                          )}
                          {book.isKindleUnlimited && (
                            <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded mt-1 ml-1">
                              KU
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 flex space-x-2">
                        <button className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center">
                          <ShoppingCart className="h-4 w-4 mr-1" />
                          Buy
                        </button>
                        <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                          <Heart className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBooks.map((book) => (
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
                            <span>{book.pages} pages</span>
                            <span className="mx-2">•</span>
                            <User className="h-4 w-4 mr-1" />
                            <span>{book.published}</span>
                          </div>
                          {book.isPrime && (
                            <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded mr-2">
                              Prime
                            </span>
                          )}
                          {book.isKindleUnlimited && (
                            <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                              KU
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-blue-600 mb-2">{book.price}</p>
                          <div className="flex space-x-2">
                            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center">
                              <ShoppingCart className="h-4 w-4 mr-1" />
                              Buy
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

export default KindleBooks;