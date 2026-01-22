'use client';

import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Search, 
  ShoppingCart, 
  User, 
  Package, 
  MapPin, 
  Menu, 
  Bell, 
  Package2, 
  Star, 
  Truck, 
  Gift, 
  Tag, 
  Settings, 
  TrendingUp, 
  DollarSign, 
  FileText, 
  Phone, 
  HelpCircle, 
  ShoppingCartIcon, 
  Shield, 
  Globe, 
  Receipt, 
  Archive, 
  RotateCcw, 
  RefreshCw, 
  Calendar, 
  BarChart3, 
  BarChart4, 
  Award, 
  Volume2, 
  CreditCard, 
  Heart, 
  Crown, 
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
  Volume2 as VolumeIcon,
  Maximize,
  Minus,
  Plus,
  Filter
} from 'lucide-react';

// Mock data for home page
const mockProducts = [
  {
    id: 'p1',
    name: 'Wireless Bluetooth Headphones',
    price: 89.99,
    originalPrice: 129.99,
    rating: 4.7,
    reviewCount: 1245,
    image: '/api/placeholder/300/300',
    category: 'Electronics',
    isPrimeExclusive: false,
    isBestSeller: true,
    isNew: false,
    discount: 30,
    tags: ['Top Rated', 'Deal'],
    deliveryInfo: 'FREE delivery tomorrow',
    primeDelivery: 'Prime FREE delivery'
  },
  {
    id: 'p2',
    name: 'Smart Fitness Watch',
    price: 199.99,
    originalPrice: 249.99,
    rating: 4.6,
    reviewCount: 876,
    image: '/api/placeholder/300/300',
    category: 'Electronics',
    isPrimeExclusive: true,
    isBestSeller: true,
    isNew: false,
    discount: 20,
    tags: ['Prime Exclusive', 'Best Seller'],
    deliveryInfo: 'FREE delivery tomorrow',
    primeDelivery: 'Prime FREE delivery'
  },
  {
    id: 'p3',
    name: 'Organic Cotton T-Shirt',
    price: 24.99,
    originalPrice: 34.99,
    rating: 4.5,
    reviewCount: 543,
    image: '/api/placeholder/300/300',
    category: 'Fashion',
    isPrimeExclusive: false,
    isBestSeller: false,
    isNew: true,
    discount: 28,
    tags: ['New', 'Sustainable'],
    deliveryInfo: 'FREE delivery in 2-3 days',
    primeDelivery: 'Prime FREE delivery'
  },
  {
    id: 'p4',
    name: 'Stainless Steel Water Bottle',
    price: 29.99,
    originalPrice: 39.99,
    rating: 4.8,
    reviewCount: 987,
    image: '/api/placeholder/300/300',
    category: 'Home & Kitchen',
    isPrimeExclusive: false,
    isBestSeller: true,
    isNew: false,
    discount: 25,
    tags: ['Best Seller', 'Eco-Friendly'],
    deliveryInfo: 'FREE delivery in 2-3 days',
    primeDelivery: 'Prime FREE delivery'
  },
  {
    id: 'p5',
    name: 'Wireless Charging Pad',
    price: 39.99,
    originalPrice: 59.99,
    rating: 4.4,
    reviewCount: 654,
    image: '/api/placeholder/300/300',
    category: 'Electronics',
    isPrimeExclusive: false,
    isBestSeller: false,
    isNew: false,
    discount: 33,
    tags: ['Popular'],
    deliveryInfo: 'FREE delivery tomorrow',
    primeDelivery: 'Prime FREE delivery'
  },
  {
    id: 'p6',
    name: 'Yoga Mat with Carrying Strap',
    price: 34.99,
    originalPrice: 49.99,
    rating: 4.7,
    reviewCount: 765,
    image: '/api/placeholder/300/300',
    category: 'Sports & Fitness',
    isPrimeExclusive: false,
    isBestSeller: true,
    isNew: false,
    discount: 30,
    tags: ['Best Seller'],
    deliveryInfo: 'FREE delivery in 2-3 days',
    primeDelivery: 'Prime FREE delivery'
  }
];

const mockCategories = [
  { id: 'c1', name: 'Electronics', icon: '📱', image: '/api/placeholder/200/200' },
  { id: 'c2', name: 'Fashion', icon: '👕', image: '/api/placeholder/200/200' },
  { id: 'c3', name: 'Home & Kitchen', icon: '🏠', image: '/api/placeholder/200/200' },
  { id: 'c4', name: 'Sports & Fitness', icon: '⚽', image: '/api/placeholder/200/200' },
  { id: 'c5', name: 'Books', icon: '📚', image: '/api/placeholder/200/200' },
  { id: 'c6', name: 'Beauty & Personal Care', icon: '💄', image: '/api/placeholder/200/200' },
  { id: 'c7', name: 'Toys & Games', icon: '🧸', image: '/api/placeholder/200/200' },
  { id: 'c8', name: 'Automotive', icon: '🚗', image: '/api/placeholder/200/200' }
];

const mockDeals = [
  { id: 'd1', title: 'Flash Sale - 50% off', timeLeft: '2h 34m', items: 156 },
  { id: 'd2', title: 'Daily Deals - Up to 70% off', timeLeft: '18h 45m', items: 89 },
  { id: 'd3', title: 'Weekly Specials', timeLeft: '4d 12h', items: 234 }
];

const mockPrimeDeals = [
  { id: 'pd1', title: 'Prime Exclusive - 40% off', timeLeft: '1d 6h', items: 78 },
  { id: 'pd2', title: 'Prime Early Access', timeLeft: '3d 8h', items: 123 }
];

const mockTrendingSearches = [
  'Wireless Earbuds',
  'Smart Home Devices',
  'Organic Skincare',
  'Fitness Equipment',
  'Eco-Friendly Products'
];

const mockRecentlyViewed = [
  { id: 'rv1', name: 'Bluetooth Speaker', image: '/api/placeholder/100/100' },
  { id: 'rv2', name: 'Coffee Maker', image: '/api/placeholder/100/100' },
  { id: 'rv3', name: 'Backpack', image: '/api/placeholder/100/100' }
];

const HomePage = () => {
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [cartItems, setCartItems] = useState(3);

  // Banner rotation effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBannerIndex((prevIndex) => (prevIndex + 1) % 3);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Searching for: ${searchQuery}`);
  };

  const addToCart = (productId: string) => {
    setCartItems(prev => prev + 1);
    alert(`Added to cart: ${productId}`);
  };

  const banners = [
    {
      id: 'b1',
      title: 'Summer Sale - Up to 70% off',
      subtitle: 'Limited time offer on selected items',
      image: '/api/placeholder/1200/400',
      cta: 'Shop Now'
    },
    {
      id: 'b2',
      title: 'Free Shipping on Orders Over $35',
      subtitle: 'Prime members get free shipping on all orders',
      image: '/api/placeholder/1200/400',
      cta: 'Learn More'
    },
    {
      id: 'b3',
      title: 'New Arrivals - Fresh Styles',
      subtitle: 'Check out our latest collection',
      image: '/api/placeholder/1200/400',
      cta: 'Explore'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-yellow-400 to-yellow-300 text-black py-2 text-center text-sm font-medium">
        Free delivery on orders over $35 for Prime members
      </div>

      {/* Header */}
      <header className="bg-yellow-400 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <button className="p-2 rounded-full hover:bg-yellow-500 mr-2">
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex items-center space-x-2">
            <div className="bg-black w-8 h-8 rounded flex items-center justify-center">
              <span className="text-white font-bold text-lg">N</span>
            </div>
            <span className="text-xl font-bold">NexMart</span>
          </div>
        </div>
        
        <div className="flex-1 max-w-2xl mx-4">
          <form onSubmit={handleSearch} className="flex">
            <select className="bg-gray-200 text-gray-900 border-r border-gray-300 rounded-l-lg px-3 py-2">
              <option>All</option>
              <option>Electronics</option>
              <option>Books</option>
              <option>Home</option>
              <option>Computers</option>
            </select>
            <input
              type="text"
              placeholder="Search products..."
              className="w-full text-gray-900 rounded-r-lg py-2 px-4 focus:outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <MapPin className="h-5 w-5 mr-1" />
            <span className="text-sm font-medium">Deliver to User-Name</span>
          </div>
          <button className="p-2 rounded-lg hover:bg-yellow-500">
            <User className="h-6 w-6" />
          </button>
          <button className="p-2 rounded-lg hover:bg-yellow-500">
            <Bell className="h-6 w-6" />
          </button>
          <button className="p-2 rounded-lg hover:bg-yellow-500 relative">
            <ShoppingCart className="h-6 w-6" />
            <span className="absolute top-0 right-0 bg-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {cartItems}
            </span>
          </button>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="relative overflow-hidden">
        <div className="relative h-64 md:h-80">
          <img 
            src={banners[currentBannerIndex].image} 
            alt={banners[currentBannerIndex].title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
            <div className="text-center text-white">
              <h2 className="text-2xl md:text-4xl font-bold mb-2">{banners[currentBannerIndex].title}</h2>
              <p className="text-lg mb-4">{banners[currentBannerIndex].subtitle}</p>
              <button className="bg-yellow-500 text-black px-6 py-3 rounded-lg font-medium hover:bg-yellow-400">
                {banners[currentBannerIndex].cta}
              </button>
            </div>
          </div>
        </div>
        
        {/* Banner Navigation */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              className={`w-3 h-3 rounded-full ${
                index === currentBannerIndex ? 'bg-white' : 'bg-white bg-opacity-50'
              }`}
              onClick={() => setCurrentBannerIndex(index)}
            />
          ))}
        </div>
        
        {/* Banner Controls */}
        <button 
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70"
          onClick={() => setCurrentBannerIndex((prev) => (prev - 1 + banners.length) % banners.length)}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button 
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70"
          onClick={() => setCurrentBannerIndex((prev) => (prev + 1) % banners.length)}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Trending Searches */}
      <div className="bg-white p-4 border-b">
        <div className="flex items-center mb-2">
          <VolumeIcon className="h-5 w-5 text-gray-500 mr-2" />
          <span className="font-medium text-gray-700">Trending:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {mockTrendingSearches.map((search, index) => (
            <button
              key={index}
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1 rounded-full text-sm"
              onClick={() => setSearchQuery(search)}
            >
              {search}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Categories Grid */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Shop by Category</h2>
            <button className="text-blue-600 text-sm font-medium">See All</button>
          </div>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
            {mockCategories.map((category) => (
              <div 
                key={category.id} 
                className="bg-white rounded-lg shadow p-4 text-center hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedCategory(category.id)}
              >
                <div className="text-2xl mb-2">{category.icon}</div>
                <p className="text-sm font-medium text-gray-900">{category.name}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Deals Section */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Today's Deals</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {mockDeals.map((deal) => (
              <div key={deal.id} className="bg-red-600 text-white rounded-lg p-4">
                <h3 className="font-bold text-lg">{deal.title}</h3>
                <p className="text-sm mt-2">Time left: {deal.timeLeft}</p>
                <p className="text-sm">{deal.items} items</p>
                <button className="mt-3 bg-white text-red-600 px-4 py-2 rounded-lg text-sm font-medium">
                  Shop Now
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Prime Exclusive Deals */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Prime Exclusive Deals</h2>
            <button className="text-blue-600 text-sm font-medium">See All</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockPrimeDeals.map((deal) => (
              <div key={deal.id} className="bg-yellow-400 text-gray-900 rounded-lg p-4">
                <div className="flex items-center">
                  <Crown className="h-5 w-5 text-yellow-800 mr-2" />
                  <h3 className="font-bold">{deal.title}</h3>
                </div>
                <p className="text-sm mt-2">Time left: {deal.timeLeft}</p>
                <p className="text-sm">{deal.items} items</p>
                <button className="mt-3 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium">
                  Prime Members Only
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Best Sellers */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Best Sellers</h2>
            <button className="text-blue-600 text-sm font-medium">See All</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {mockProducts.filter(p => p.isBestSeller).map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-40 object-contain p-2"
                  />
                  <div className="absolute top-2 right-2">
                    <button className="p-1 bg-white rounded-full shadow-md hover:bg-gray-100">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                  {product.discount > 0 && (
                    <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                      {product.discount}% OFF
                    </div>
                  )}
                  {product.isPrimeExclusive && (
                    <div className="absolute bottom-2 left-2 bg-yellow-400 text-gray-900 text-xs font-bold px-2 py-1 rounded">
                      PRIME
                    </div>
                  )}
                </div>
                
                <div className="p-3">
                  <h3 className="font-medium text-sm line-clamp-2 mb-1">{product.name}</h3>
                  <div className="flex items-center mb-1">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-blue-600 ml-1">
                      ({product.reviewCount})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-gray-900">${product.price}</span>
                      <span className="text-xs text-gray-500 line-through ml-1">${product.originalPrice}</span>
                    </div>
                    <button 
                      className="text-xs bg-yellow-400 hover:bg-yellow-500 px-2 py-1 rounded"
                      onClick={() => addToCart(product.id)}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* New Arrivals */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">New Arrivals</h2>
            <button className="text-blue-600 text-sm font-medium">See All</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {mockProducts.filter(p => p.isNew).map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-40 object-contain p-2"
                  />
                  <div className="absolute top-2 right-2">
                    <button className="p-1 bg-white rounded-full shadow-md hover:bg-gray-100">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                  {product.tags.includes('New') && (
                    <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
                      NEW
                    </div>
                  )}
                </div>
                
                <div className="p-3">
                  <h3 className="font-medium text-sm line-clamp-2 mb-1">{product.name}</h3>
                  <div className="flex items-center mb-1">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-blue-600 ml-1">
                      ({product.reviewCount})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-gray-900">${product.price}</span>
                      <span className="text-xs text-gray-500 line-through ml-1">${product.originalPrice}</span>
                    </div>
                    <button 
                      className="text-xs bg-yellow-400 hover:bg-yellow-500 px-2 py-1 rounded"
                      onClick={() => addToCart(product.id)}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recently Viewed */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recently Viewed</h2>
          <div className="flex overflow-x-auto space-x-4 pb-2">
            {mockRecentlyViewed.map((item) => (
              <div key={item.id} className="flex-shrink-0 w-32 bg-white rounded-lg shadow p-3 text-center">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-24 object-contain mb-2"
                />
                <p className="text-xs font-medium line-clamp-2">{item.name}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Recommended For You */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Recommended For You</h2>
            <button className="text-blue-600 text-sm font-medium">See All</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {mockProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-40 object-contain p-2"
                  />
                  <div className="absolute top-2 right-2">
                    <button className="p-1 bg-white rounded-full shadow-md hover:bg-gray-100">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="p-3">
                  <h3 className="font-medium text-sm line-clamp-2 mb-1">{product.name}</h3>
                  <div className="flex items-center mb-1">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-blue-600 ml-1">
                      ({product.reviewCount})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-gray-900">${product.price}</span>
                      <span className="text-xs text-gray-500 line-through ml-1">${product.originalPrice}</span>
                    </div>
                    <button 
                      className="text-xs bg-yellow-400 hover:bg-yellow-500 px-2 py-1 rounded"
                      onClick={() => addToCart(product.id)}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Navigation (Mobile) */}
      <div className="fixed bottom-0 left-0 right-0 bg-yellow-400 border-t border-gray-300 md:hidden">
        <div className="flex justify-around py-2">
          <button className="flex flex-col items-center p-2 text-gray-900">
            <Home className="h-6 w-6" />
            <span className="text-xs mt-1">Home</span>
          </button>
          <button className="flex flex-col items-center p-2 text-gray-600">
            <Search className="h-6 w-6" />
            <span className="text-xs mt-1">Search</span>
          </button>
          <button className="flex flex-col items-center p-2 text-gray-600">
            <Package className="h-6 w-6" />
            <span className="text-xs mt-1">Orders</span>
          </button>
          <button className="flex flex-col items-center p-2 text-gray-600">
            <User className="h-6 w-6" />
            <span className="text-xs mt-1">Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;