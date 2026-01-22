'use client';

import React, { useState } from 'react';
import { Gift, CreditCard, DollarSign, Euro, IndianRupee, ShoppingCart, Heart, Share, Filter, Grid, List, Package, Users, BarChart3, TrendingUp, Zap } from 'lucide-react';

interface GiftCard {
  id: string;
  name: string;
  description: string;
  denominations: number[];
  minAmount: number;
  maxAmount: number;
  category: string;
  rating: number;
  reviewCount: number;
  popularityScore: number;
  image: string;
  isPrimeExclusive: boolean;
  discountPercentage?: number;
  isCustomizable: boolean;
  deliveryOptions: string[];
}

const mockGiftCards: GiftCard[] = [
  {
    id: 'gc-1',
    name: 'NexMart Digital Gift Card',
    description: 'Redeemable for millions of items on NexMart.com',
    denominations: [10, 25, 50, 100, 250, 500],
    minAmount: 10,
    maxAmount: 500,
    category: 'Digital',
    rating: 4.8,
    reviewCount: 1245,
    popularityScore: 98,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: false,
    discountPercentage: 5,
    isCustomizable: true,
    deliveryOptions: ['Email', 'Printable']
  },
  {
    id: 'gc-2',
    name: 'NexMart Physical Gift Card',
    description: 'Physical card shipped to your address',
    denominations: [25, 50, 100, 200, 500],
    minAmount: 25,
    maxAmount: 500,
    category: 'Physical',
    rating: 4.7,
    reviewCount: 892,
    popularityScore: 92,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: true,
    discountPercentage: 10,
    isCustomizable: true,
    deliveryOptions: ['Mail']
  },
  {
    id: 'gc-3',
    name: 'Electronics Store Gift Card',
    description: 'Spend on electronics and gadgets',
    denominations: [25, 50, 100, 200],
    minAmount: 25,
    maxAmount: 200,
    category: 'Electronics',
    rating: 4.6,
    reviewCount: 765,
    popularityScore: 89,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: false,
    isCustomizable: false,
    deliveryOptions: ['Email', 'Printable']
  },
  {
    id: 'gc-4',
    name: 'Home & Kitchen Gift Card',
    description: 'Perfect for home improvement and kitchen essentials',
    denominations: [25, 50, 100, 150],
    minAmount: 25,
    maxAmount: 150,
    category: 'Home & Kitchen',
    rating: 4.5,
    reviewCount: 654,
    popularityScore: 85,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: false,
    discountPercentage: 3,
    isCustomizable: true,
    deliveryOptions: ['Email', 'Printable']
  },
  {
    id: 'gc-5',
    name: 'Fashion & Apparel Gift Card',
    description: 'Spend on clothing and accessories',
    denominations: [25, 50, 75, 100, 200],
    minAmount: 25,
    maxAmount: 200,
    category: 'Fashion',
    rating: 4.7,
    reviewCount: 987,
    popularityScore: 94,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: false,
    isCustomizable: true,
    deliveryOptions: ['Email', 'Printable']
  },
  {
    id: 'gc-6',
    name: 'Prime Video Gift Card',
    description: 'Redeem for Prime Video subscription',
    denominations: [15, 30, 60, 100],
    minAmount: 15,
    maxAmount: 100,
    category: 'Entertainment',
    rating: 4.9,
    reviewCount: 1123,
    popularityScore: 96,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: true,
    discountPercentage: 15,
    isCustomizable: false,
    deliveryOptions: ['Email']
  },
  {
    id: 'gc-7',
    name: 'NexMart Fresh Gift Card',
    description: 'Spend on groceries and fresh items',
    denominations: [20, 40, 80, 150],
    minAmount: 20,
    maxAmount: 150,
    category: 'Grocery',
    rating: 4.6,
    reviewCount: 876,
    popularityScore: 88,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: false,
    isCustomizable: false,
    deliveryOptions: ['Email', 'Printable']
  },
  {
    id: 'gc-8',
    name: 'Restaurant & Dining Gift Card',
    description: 'Redeem at participating restaurants',
    denominations: [25, 50, 100],
    minAmount: 25,
    maxAmount: 100,
    category: 'Dining',
    rating: 4.4,
    reviewCount: 543,
    popularityScore: 82,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: false,
    discountPercentage: 8,
    isCustomizable: true,
    deliveryOptions: ['Email', 'Printable']
  }
];

const GiftCardsPage = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popularity' | 'rating' | 'name'>('popularity');
  const [selectedAmount, setSelectedAmount] = useState<number>(50);
  const [selectedCard, setSelectedCard] = useState<GiftCard | null>(null);
  const [customAmount, setCustomAmount] = useState<number>(50);
  const [isCustomAmount, setIsCustomAmount] = useState<boolean>(false);

  const categories = Array.from(new Set(mockGiftCards.map(item => item.category)));

  const filteredCards = mockGiftCards.filter(card => 
    filterCategory === 'all' || card.category === filterCategory
  );

  const sortedCards = [...filteredCards].sort((a, b) => {
    if (sortBy === 'popularity') {
      return b.popularityScore - a.popularityScore;
    } else if (sortBy === 'rating') {
      return b.rating - a.rating;
    } else if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    return 0;
  });

  const handlePurchase = (card: GiftCard) => {
    setSelectedCard(card);
  };

  const confirmPurchase = () => {
    alert(`Gift card purchase confirmed for $${isCustomAmount ? customAmount : selectedAmount}`);
    setSelectedCard(null);
  };

  const getCurrencyIcon = () => {
    return <DollarSign className="h-5 w-5" />;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center">
            <Gift className="h-12 w-12 mr-4" />
            <div>
              <h1 className="text-3xl font-bold">Gift Cards</h1>
              <p className="mt-2 text-purple-100">Give the gift of choice with NexMart Gift Cards</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Gift className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Gift Card Types</p>
                <p className="text-2xl font-bold text-gray-900">{mockGiftCards.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                <p className="text-2xl font-bold text-gray-900">
                  {mockGiftCards.reduce((sum, gc) => sum + gc.reviewCount, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(mockGiftCards.reduce((sum, gc) => sum + gc.rating, 0) / mockGiftCards.length).toFixed(1)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <BarChart3 className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Popularity</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(mockGiftCards.reduce((sum, gc) => sum + gc.popularityScore, 0) / mockGiftCards.length)}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Purchase Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Purchase a Gift Card</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Select Gift Card</h3>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                {mockGiftCards.map(card => (
                  <option key={card.id} value={card.id}>{card.name}</option>
                ))}
              </select>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Select Amount</h3>
              <div className="flex flex-wrap gap-2">
                {[10, 25, 50, 100, 200].map(amount => (
                  <button
                    key={amount}
                    className={`px-4 py-2 rounded-lg border ${
                      selectedAmount === amount 
                        ? 'bg-purple-600 text-white border-purple-600' 
                        : 'border-gray-300 text-gray-700'
                    }`}
                    onClick={() => {
                      setSelectedAmount(amount);
                      setIsCustomAmount(false);
                    }}
                  >
                    ${amount}
                  </button>
                ))}
                <button
                  className={`px-4 py-2 rounded-lg border ${
                    isCustomAmount 
                      ? 'bg-purple-600 text-white border-purple-600' 
                      : 'border-gray-300 text-gray-700'
                  }`}
                  onClick={() => setIsCustomAmount(true)}
                >
                  Custom
                </button>
              </div>
              {isCustomAmount && (
                <div className="mt-3 flex items-center">
                  <span className="mr-2"><DollarSign className="h-5 w-5 text-gray-500" /></span>
                  <input
                    type="number"
                    min="10"
                    max="500"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="Enter amount"
                  />
                </div>
              )}
            </div>
          </div>
          <div className="mt-6">
            <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-medium">
              Purchase Gift Card
            </button>
          </div>
        </div>

        {/* Filters and Sorting */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          
          <div className="flex flex-wrap gap-2 items-center">
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'popularity' | 'rating' | 'name')}
            >
              <option value="popularity">Sort by Popularity</option>
              <option value="rating">Sort by Rating</option>
              <option value="name">Sort by Name</option>
            </select>
            
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                className={`p-2 ${viewMode === 'grid' ? 'bg-purple-600 text-white' : 'bg-white text-gray-700'}`}
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-5 w-5" />
              </button>
              <button
                className={`p-2 ${viewMode === 'list' ? 'bg-purple-600 text-white' : 'bg-white text-gray-700'}`}
                onClick={() => setViewMode('list')}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Gift Cards Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedCards.map((card) => (
              <div key={card.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={card.image} 
                    alt={card.name} 
                    className="w-full h-48 object-contain p-4"
                  />
                  <div className="absolute top-2 right-2">
                    <button className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                  {card.isPrimeExclusive && (
                    <div className="absolute top-2 left-2 bg-yellow-400 text-gray-900 text-xs font-bold px-2 py-1 rounded">
                      PRIME EXCLUSIVE
                    </div>
                  )}
                  {card.discountPercentage && (
                    <div className="absolute bottom-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                      {card.discountPercentage}% OFF
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-medium text-gray-900 text-sm line-clamp-2">{card.name}</h3>
                    <Gift className="h-5 w-5 text-purple-600" />
                  </div>
                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">{card.description}</p>
                  
                  <div className="flex items-center mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(card.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-blue-600 ml-1">
                      ({card.reviewCount})
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>{card.category}</span>
                    <span>Popularity: {card.popularityScore}%</span>
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-xs text-gray-600 mb-1">Available denominations:</p>
                    <div className="flex flex-wrap gap-1">
                      {card.denominations.slice(0, 3).map(amount => (
                        <span key={amount} className="bg-gray-100 px-2 py-1 rounded text-xs">
                          ${amount}
                        </span>
                      ))}
                      {card.denominations.length > 3 && (
                        <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                          +{card.denominations.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <button 
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded text-sm font-medium transition-colors"
                    onClick={() => handlePurchase(card)}
                  >
                    Purchase Card
                  </button>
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
                    Gift Card
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Popularity
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Denominations
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Prime Exclusive
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedCards.map((card) => (
                  <tr key={card.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-16 w-16">
                          <img className="h-16 w-16 rounded-md object-contain p-1" src={card.image} alt={card.name} />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{card.name}</div>
                          <div className="text-sm text-gray-500 line-clamp-1">{card.description}</div>
                          {card.discountPercentage && (
                            <div className="mt-1">
                              <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                                {card.discountPercentage}% OFF
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {card.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 mr-1" />
                        <span>{card.rating} ({card.reviewCount})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                        <span>{card.popularityScore}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex flex-wrap gap-1">
                        {card.denominations.slice(0, 3).map(amount => (
                          <span key={amount} className="bg-gray-100 px-2 py-1 rounded text-xs">
                            ${amount}
                          </span>
                        ))}
                        {card.denominations.length > 3 && (
                          <span className="text-xs text-blue-600">+{card.denominations.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {card.isPrimeExclusive ? (
                        <span className="px-2 py-1 text-xs font-bold rounded bg-yellow-100 text-yellow-800">
                          Yes
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-bold rounded bg-gray-100 text-gray-800">
                          No
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button 
                        className="text-purple-600 hover:text-purple-900 mr-3"
                        onClick={() => handlePurchase(card)}
                      >
                        Purchase
                      </button>
                      <button className="text-gray-600 hover:text-gray-900">
                        <Heart className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Categories Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Gift Cards by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((category) => {
              const categoryCards = mockGiftCards.filter(gc => gc.category === category);
              const topCard = categoryCards.reduce((prev, current) => 
                (prev.popularityScore > current.popularityScore) ? prev : current
              );
              
              return (
                <div key={category} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="text-center">
                    <div className="bg-gray-100 rounded-lg p-4 mb-3">
                      <Gift className="h-12 w-12 mx-auto text-gray-400" />
                    </div>
                    <h3 className="font-medium text-gray-900">{category}</h3>
                    <p className="text-sm text-gray-500 mt-1">{categoryCards.length} gift cards</p>
                    <div className="mt-3">
                      <p className="text-xs text-gray-600">Top: {topCard.name}</p>
                      <p className="text-xs text-green-600">Popularity: {topCard.popularityScore}%</p>
                    </div>
                    <button className="mt-3 text-purple-600 text-sm font-medium">View All</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Gift className="h-10 w-10 text-purple-600 mr-3" />
            <div>
              <h3 className="font-bold">Digital & Physical</h3>
              <p className="text-sm text-gray-600">Multiple delivery options</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Zap className="h-10 w-10 text-purple-600 mr-3" />
            <div>
              <h3 className="font-bold">Instant Delivery</h3>
              <p className="text-sm text-gray-600">Email delivery available</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Users className="h-10 w-10 text-purple-600 mr-3" />
            <div>
              <h3 className="font-bold">Perfect Gift</h3>
              <p className="text-sm text-gray-600">For any occasion</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <BarChart3 className="h-10 w-10 text-purple-600 mr-3" />
            <div>
              <h3 className="font-bold">Flexible Denominations</h3>
              <p className="text-sm text-gray-600">Choose your amount</p>
            </div>
          </div>
        </div>
      </div>

      {/* Purchase Modal */}
      {selectedCard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Purchase Gift Card</h2>
                <button 
                  className="text-gray-500 hover:text-gray-700"
                  onClick={() => setSelectedCard(null)}
                >
                  ✕
                </button>
              </div>
              
              <div className="flex items-center mb-6">
                <img 
                  src={selectedCard.image} 
                  alt={selectedCard.name} 
                  className="w-24 h-24 object-contain mr-4"
                />
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedCard.name}</h3>
                  <p className="text-gray-600">{selectedCard.description}</p>
                  <div className="flex items-center mt-2">
                    <div className="flex text-yellow-400 mr-2">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(selectedCard.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span>({selectedCard.reviewCount} reviews)</span>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Select Amount</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedCard.denominations.map(amount => (
                    <button
                      key={amount}
                      className={`px-4 py-2 rounded-lg border ${
                        selectedAmount === amount 
                          ? 'bg-purple-600 text-white border-purple-600' 
                          : 'border-gray-300 text-gray-700'
                      }`}
                      onClick={() => {
                        setSelectedAmount(amount);
                        setIsCustomAmount(false);
                      }}
                    >
                      ${amount}
                    </button>
                  ))}
                  <button
                    className={`px-4 py-2 rounded-lg border ${
                      isCustomAmount 
                        ? 'bg-purple-600 text-white border-purple-600' 
                        : 'border-gray-300 text-gray-700'
                    }`}
                    onClick={() => setIsCustomAmount(true)}
                  >
                    Custom
                  </button>
                </div>
                {isCustomAmount && (
                  <div className="mt-3 flex items-center">
                    <span className="mr-2"><DollarSign className="h-5 w-5 text-gray-500" /></span>
                    <input
                      type="number"
                      min={selectedCard.minAmount}
                      max={selectedCard.maxAmount}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(Number(e.target.value))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      placeholder={`Enter amount (${selectedCard.minAmount}-${selectedCard.maxAmount})`}
                    />
                  </div>
                )}
              </div>
              
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Delivery Options</h3>
                <div className="space-y-2">
                  {selectedCard.deliveryOptions.map(option => (
                    <div key={option} className="flex items-center p-3 border border-gray-300 rounded-lg">
                      <input 
                        type="radio" 
                        id={option} 
                        name="delivery" 
                        className="mr-3" 
                        defaultChecked={option === selectedCard.deliveryOptions[0]}
                      />
                      <label htmlFor={option} className="text-gray-700">{option}</label>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between mb-2">
                  <span>Gift Card:</span>
                  <span>{selectedCard.name}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Amount:</span>
                  <span>${isCustomAmount ? customAmount : selectedAmount}</span>
                </div>
                {selectedCard.discountPercentage && (
                  <div className="flex justify-between mb-2 text-green-600">
                    <span>Discount:</span>
                    <span>-${(isCustomAmount ? customAmount : selectedAmount) * (selectedCard.discountPercentage/100)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-300">
                  <span>Total:</span>
                  <span>
                    ${(
                      (isCustomAmount ? customAmount : selectedAmount) * 
                      (1 - (selectedCard.discountPercentage || 0)/100)
                    ).toFixed(2)}
                  </span>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button 
                  className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700"
                  onClick={confirmPurchase}
                >
                  Confirm Purchase
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GiftCardsPage;