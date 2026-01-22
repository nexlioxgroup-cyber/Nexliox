'use client';

import { Search, MoreVertical, Heart, Share, Star, ShoppingCart, Filter, Grid3X3, List } from 'lucide-react';
import { useState } from 'react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  category: string;
  isFavorite: boolean;
  isAvailable: boolean;
}

const Catalog = () => {
  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      name: 'Wireless Bluetooth Headphones',
      description: 'High-quality sound with noise cancellation',
      price: 129.99,
      originalPrice: 149.99,
      rating: 4.5,
      reviewCount: 124,
      image: 'https://placehold.co/300x300/3b82f6/white?text=Headphones',
      category: 'Electronics',
      isFavorite: false,
      isAvailable: true
    },
    {
      id: '2',
      name: 'Smart Fitness Watch',
      description: 'Track your health and fitness goals',
      price: 199.99,
      rating: 4.7,
      reviewCount: 89,
      image: 'https://placehold.co/300x300/ef4444/white?text=Watch',
      category: 'Electronics',
      isFavorite: true,
      isAvailable: true
    },
    {
      id: '3',
      name: 'Organic Cotton T-Shirt',
      description: 'Comfortable and eco-friendly',
      price: 29.99,
      rating: 4.2,
      reviewCount: 67,
      image: 'https://placehold.co/300x300/22c55e/white?text=T-Shirt',
      category: 'Clothing',
      isFavorite: false,
      isAvailable: true
    },
    {
      id: '4',
      name: 'Stainless Steel Water Bottle',
      description: 'Keep your drinks hot or cold for hours',
      price: 24.99,
      originalPrice: 29.99,
      rating: 4.8,
      reviewCount: 156,
      image: 'https://placehold.co/300x300/f97316/white?text=Bottle',
      category: 'Home',
      isFavorite: false,
      isAvailable: true
    },
    {
      id: '5',
      name: 'Leather Wallet',
      description: 'Premium genuine leather wallet',
      price: 49.99,
      rating: 4.4,
      reviewCount: 43,
      image: 'https://placehold.co/300x300/8b5cf6/white?text=Wallet',
      category: 'Accessories',
      isFavorite: false,
      isAvailable: false
    },
    {
      id: '6',
      name: 'Desk Lamp with USB Ports',
      description: 'Modern LED desk lamp with charging ports',
      price: 39.99,
      rating: 4.6,
      reviewCount: 78,
      image: 'https://placehold.co/300x300/06b6d4/white?text=Lamp',
      category: 'Home',
      isFavorite: false,
      isAvailable: true
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'price-low' | 'price-high' | 'rating' | 'newest'>('rating');

  const categories = ['All', 'Electronics', 'Clothing', 'Home', 'Accessories'];

  const filteredProducts = products
    .filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0; // newest would require a date field
    });

  const toggleFavorite = (id: string) => {
    setProducts(products.map(product => 
      product.id === id ? { ...product, isFavorite: !product.isFavorite } : product
    ));
  };

  const addToCart = (id: string) => {
    // In a real app, this would add the product to the cart
    alert(`Added to cart: ${products.find(p => p.id === id)?.name}`);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Catalog</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Search Bar */}
      <div className="p-4 bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Search products"
            className="w-full p-3 pl-10 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
        </div>
      </div>

      {/* Filters and Sorting */}
      <div className="p-4 bg-white flex items-center justify-between">
        <div className="flex space-x-2 overflow-x-auto">
          {categories.map(category => (
            <button
              key={category}
              className={`px-4 py-2 rounded-full whitespace-nowrap ${
                activeCategory === category
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <Filter className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* View Controls */}
      <div className="p-4 bg-white flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {filteredProducts.length} products
        </div>
        <div className="flex items-center space-x-2">
          <select 
            className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
          >
            <option value="rating">Top Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
          <button 
            className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
            onClick={() => setViewMode('grid')}
          >
            <Grid3X3 className="w-5 h-5" />
          </button>
          <button 
            className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
            onClick={() => setViewMode('list')}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Product List */}
      <div className="flex-1 overflow-y-auto p-4">
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 gap-4">
            {filteredProducts.map(product => (
              <div key={product.id} className="bg-white rounded-lg overflow-hidden shadow-sm">
                <div className="relative">
                  <div className="h-40 bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center">
                    <span className="text-white text-sm">Product Image</span>
                  </div>
                  <button 
                    className={`absolute top-2 right-2 p-2 rounded-full ${
                      product.isFavorite ? 'bg-red-500 text-white' : 'bg-white text-gray-600'
                    }`}
                    onClick={() => toggleFavorite(product.id)}
                  >
                    <Heart className={`w-4 h-4 ${product.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                  {product.originalPrice && (
                    <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                      Sale
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="font-semibold truncate">{product.name}</h3>
                  <div className="flex items-center mt-1">
                    <div className="flex items-center">
                      <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      <span className="text-xs text-gray-600 ml-1">{product.rating}</span>
                    </div>
                    <span className="text-xs text-gray-500 mx-1">•</span>
                    <span className="text-xs text-gray-500">({product.reviewCount})</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <span className="font-bold">${product.price}</span>
                      {product.originalPrice && (
                        <span className="text-xs text-gray-500 line-through ml-1">${product.originalPrice}</span>
                      )}
                    </div>
                    <button 
                      className={`p-2 rounded-full ${
                        product.isAvailable 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                      onClick={() => addToCart(product.id)}
                      disabled={!product.isAvailable}
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.map(product => (
              <div key={product.id} className="bg-white rounded-lg overflow-hidden shadow-sm flex">
                <div className="w-24 h-24 bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center">
                  <span className="text-white text-xs">Img</span>
                </div>
                <div className="flex-1 p-3">
                  <div className="flex justify-between">
                    <h3 className="font-semibold text-sm">{product.name}</h3>
                    <button 
                      className={`p-1 rounded-full ${
                        product.isFavorite ? 'bg-red-500 text-white' : 'text-gray-600'
                      }`}
                      onClick={() => toggleFavorite(product.id)}
                    >
                      <Heart className={`w-4 h-4 ${product.isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{product.description}</p>
                  <div className="flex items-center mt-2">
                    <div className="flex items-center">
                      <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      <span className="text-xs text-gray-600 ml-1">{product.rating}</span>
                    </div>
                    <span className="text-xs text-gray-500 mx-1">•</span>
                    <span className="text-xs text-gray-500">({product.reviewCount})</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <span className="font-bold text-sm">${product.price}</span>
                      {product.originalPrice && (
                        <span className="text-xs text-gray-500 line-through ml-1">${product.originalPrice}</span>
                      )}
                    </div>
                    <button 
                      className={`px-3 py-1 rounded text-xs ${
                        product.isAvailable 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                      onClick={() => addToCart(product.id)}
                      disabled={!product.isAvailable}
                    >
                      {product.isAvailable ? 'Add' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <ShoppingCart className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-500 max-w-md">
              {searchTerm ? `No products match your search for "${searchTerm}"` : 'No products available in this category.'}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <ShoppingCart className="w-6 h-6" />
          <span className="text-xs mt-1">Cart</span>
        </button>
        <button className="flex flex-col items-center text-blue-500">
          <Grid3X3 className="w-6 h-6" />
          <span className="text-xs mt-1">Catalog</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Heart className="w-6 h-6" />
          <span className="text-xs mt-1">Favorites</span>
        </button>
      </div>
    </div>
  );
};

export default Catalog;