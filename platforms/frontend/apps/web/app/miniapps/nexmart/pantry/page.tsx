'use client';

import { useState } from 'react';
import { ShoppingCart, Star, Clock, MapPin, Filter, Search, Heart, Plus, Minus, Package2 } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  reviewCount: number;
  category: string;
  isPrimeEligible: boolean;
  isFresh: boolean;
  deliveryTime: string;
  unit: string;
  unitPrice: number;
  brand: string;
}

const NexMartPantryPage = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<{[key: string]: number}>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('relevance');

  const categories = [
    { id: 'all', name: 'All Products', icon: Package2 },
    { id: 'canned', name: 'Canned Goods', icon: Package2 },
    { id: 'pasta', name: 'Pasta & Noodles', icon: Package2 },
    { id: 'rice', name: 'Rice & Grains', icon: Package2 },
    { id: 'sauces', name: 'Sauces & Condiments', icon: Package2 },
    { id: 'snacks', name: 'Snacks', icon: Package2 },
    { id: 'cereal', name: 'Cereal & Breakfast', icon: Package2 },
    { id: 'oil', name: 'Oils & Cooking', icon: Package2 },
  ];

  const products: Product[] = [
    {
      id: '1',
      name: 'Organic Pasta Sauce',
      price: 3.99,
      originalPrice: 4.99,
      image: '/placeholder.jpg',
      rating: 4.5,
      reviewCount: 128,
      category: 'sauces',
      isPrimeEligible: true,
      isFresh: false,
      deliveryTime: 'Tomorrow',
      unit: 'jar',
      unitPrice: 3.99,
      brand: 'Organic Kitchen'
    },
    {
      id: '2',
      name: 'Whole Wheat Pasta',
      price: 2.49,
      image: '/placeholder.jpg',
      rating: 4.3,
      reviewCount: 95,
      category: 'pasta',
      isPrimeEligible: true,
      isFresh: false,
      deliveryTime: 'Tomorrow',
      unit: 'lb',
      unitPrice: 2.49,
      brand: 'Pasta Delight'
    },
    {
      id: '3',
      name: 'Basmati Rice',
      price: 5.99,
      originalPrice: 6.99,
      image: '/placeholder.jpg',
      rating: 4.7,
      reviewCount: 76,
      category: 'rice',
      isPrimeEligible: true,
      isFresh: false,
      deliveryTime: 'Tomorrow',
      unit: '2lb bag',
      unitPrice: 2.99,
      brand: 'Golden Grain'
    },
    {
      id: '4',
      name: 'Olive Oil Extra Virgin',
      price: 8.99,
      image: '/placeholder.jpg',
      rating: 4.8,
      reviewCount: 142,
      category: 'oil',
      isPrimeEligible: true,
      isFresh: false,
      deliveryTime: 'Tomorrow',
      unit: '16oz bottle',
      unitPrice: 8.99,
      brand: 'Mediterranean Gold'
    },
    {
      id: '5',
      name: 'Crunchy Salted Chips',
      price: 3.49,
      image: '/placeholder.jpg',
      rating: 4.2,
      reviewCount: 89,
      category: 'snacks',
      isPrimeEligible: true,
      isFresh: false,
      deliveryTime: 'Tomorrow',
      unit: 'bag',
      unitPrice: 3.49,
      brand: 'Snack Master'
    },
    {
      id: '6',
      name: 'Maple Syrup',
      price: 7.99,
      originalPrice: 9.99,
      image: '/placeholder.jpg',
      rating: 4.9,
      reviewCount: 67,
      category: 'sauces',
      isPrimeEligible: true,
      isFresh: false,
      deliveryTime: 'Tomorrow',
      unit: '12oz bottle',
      unitPrice: 7.99,
      brand: 'Pure Maple Co.'
    },
    {
      id: '7',
      name: 'Granola Cereal',
      price: 4.99,
      image: '/placeholder.jpg',
      rating: 4.4,
      reviewCount: 103,
      category: 'cereal',
      isPrimeEligible: true,
      isFresh: false,
      deliveryTime: 'Tomorrow',
      unit: 'box',
      unitPrice: 4.99,
      brand: 'Morning Delight'
    },
    {
      id: '8',
      name: 'Tomato Paste',
      price: 1.99,
      image: '/placeholder.jpg',
      rating: 4.1,
      reviewCount: 54,
      category: 'canned',
      isPrimeEligible: true,
      isFresh: false,
      deliveryTime: 'Tomorrow',
      unit: 'can',
      unitPrice: 1.99,
      brand: 'Tomato Farms'
    },
  ];

  const filteredProducts = products.filter(product => {
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const toggleFavorite = (id: string) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(favId => favId !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  const addToCart = (id: string) => {
    setCart(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const removeFromCart = (id: string) => {
    if (cart[id] && cart[id] > 1) {
      setCart(prev => ({
        ...prev,
        [id]: prev[id] - 1
      }));
    } else {
      setCart(prev => {
        const newCart = {...prev};
        delete newCart[id];
        return newCart;
      });
    }
  };

  const cartTotal = Object.entries(cart).reduce((total, [id, quantity]) => {
    const product = products.find(p => p.id === id);
    return total + (product ? product.price * quantity : 0);
  }, 0);

  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-600 to-orange-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">NexMart Pantry</h1>
              <p className="text-amber-100 mt-1">Essential pantry items delivered to your door</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search pantry essentials..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full md:w-80 pl-10 pr-4 py-2 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                />
              </div>
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg">
                <MapPin className="w-5 h-5" />
                <span>Deliver to 123 Main St</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <h2 className="font-semibold text-gray-900 mb-4">Categories</h2>
              <ul className="space-y-2">
                {categories.map((category) => (
                  <li key={category.id}>
                    <button
                      onClick={() => setActiveCategory(category.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-3 ${
                        activeCategory === category.id
                          ? 'bg-amber-100 text-amber-800'
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      <category.icon className="w-5 h-5" />
                      <span>{category.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mt-6">
              <h2 className="font-semibold text-gray-900 mb-4">Filters</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Price Range</h3>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="0"
                      max="20"
                      className="w-full"
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>$0</span>
                    <span>$20</span>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Brand</h3>
                  <div className="space-y-2">
                    {['Organic Kitchen', 'Pasta Delight', 'Golden Grain', 'Mediterranean Gold'].map((brand) => (
                      <label key={brand} className="flex items-center">
                        <input type="checkbox" className="rounded text-amber-600" />
                        <span className="ml-2 text-sm text-gray-700">{brand}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Prime Eligible</h3>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded text-amber-600" />
                    <span className="ml-2 text-sm text-gray-700">Prime Free Shipping</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {activeCategory === 'all' ? 'All Pantry Items' : categories.find(c => c.id === activeCategory)?.name}
                  </h2>
                  <p className="text-gray-600">{sortedProducts.length} products</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-gray-600">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="name">Name A-Z</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedProducts.map((product) => (
                <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="relative">
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      onClick={() => toggleFavorite(product.id)}
                      className={`absolute top-3 right-3 p-2 rounded-full ${
                        favorites.includes(product.id) 
                          ? 'bg-red-500 text-white' 
                          : 'bg-white text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${favorites.includes(product.id) ? 'fill-current' : ''}`} />
                    </button>
                    {product.originalPrice && (
                      <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                        Save ${(product.originalPrice - product.price).toFixed(2)}
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-gray-900 line-clamp-2">{product.name}</h3>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-gray-600">{product.brand}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600 ml-1">{product.rating}</span>
                      </div>
                      <span className="text-sm text-gray-500">({product.reviewCount})</span>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg font-bold text-gray-900">${product.price.toFixed(2)}</span>
                      {product.originalPrice && (
                        <span className="text-sm text-gray-500 line-through">${product.originalPrice.toFixed(2)}</span>
                      )}
                      <span className="text-xs text-gray-500">/ {product.unit}</span>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{product.deliveryTime}</span>
                      </div>
                      {product.isPrimeEligible && (
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">Prime</span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      {cart[product.id] ? (
                        <div className="flex items-center border border-gray-300 rounded-lg">
                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-3 py-2 text-gray-900">{cart[product.id]}</span>
                          <button
                            onClick={() => addToCart(product.id)}
                            className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(product.id)}
                          className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition-colors"
                        >
                          Add to Cart
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Cart Summary */}
      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <ShoppingCart className="w-6 h-6 text-gray-600" />
              <span className="font-medium text-gray-900">{cartCount} items in cart</span>
              <span className="text-lg font-bold text-gray-900">${cartTotal.toFixed(2)}</span>
            </div>
            <button className="bg-amber-600 text-white px-6 py-3 rounded-lg hover:bg-amber-700">
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NexMartPantryPage;